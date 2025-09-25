"use client";

import mqttClient, { MqttClient } from "mqtt";
import { useEffect, useMemo, useRef, useState } from "react";

import MqttContext from "./Context";
import { ConnectorProps, Error, IMqttContext } from "./types";

export default function Connector({
  children,
  options = { keepalive: 0 },
  parserMethod,
}: ConnectorProps) {
  const brokerUrl = process.env.NEXT_PUBLIC_SOCKET_URL || "";

  const clientRef = useRef(false);
  const [connectionStatus, setStatus] = useState<string | Error>("Offline");
  const [client, setClient] = useState<MqttClient | null>(null);

  useEffect(() => {
    if (clientRef.current || !brokerUrl) return;
    clientRef.current = true;
    setStatus("Connecting");
    console.log("Trying to connect to broker:", brokerUrl);

    const mqtt = mqttClient.connect(brokerUrl, options);

    mqtt.on("connect", () => {
      console.debug("MQTT connected");
      setStatus("Connected");
      setClient(mqtt);
    });

    mqtt.on("reconnect", () => {
      console.debug("MQTT reconnecting");
      setStatus("Reconnecting");
    });

    mqtt.on("error", (err: any) => {
      console.error("MQTT error:", err);
      setStatus(err.message);
    });

    mqtt.on("offline", () => {
      console.debug("MQTT offline");
      setStatus("Offline");
    });

    mqtt.on("end", () => {
      console.debug("MQTT connection ended");
      setStatus("Offline");
    });
  }, [brokerUrl, options]);

  useEffect(
    () => () => {
      if (client && brokerUrl) {
        console.log("closing mqtt client");
        client.end(true);
        setClient(null);
        clientRef.current = false;
      }
    },
    [client, clientRef]
  );

  const value: IMqttContext = useMemo<IMqttContext>(
    () => ({
      connectionStatus,
      client,
      parserMethod,
    }),
    [connectionStatus, client, parserMethod]
  );

  return <MqttContext.Provider value={value}>{children}</MqttContext.Provider>;
}
