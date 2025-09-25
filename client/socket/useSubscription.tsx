import { IClientSubscribeOptions } from "mqtt";
import { matches } from "mqtt-pattern";
import { useCallback, useContext, useEffect, useState } from "react";

import MqttContext from "./Context";
import { IMqttContext as Context, IMessage, IUseSubscription } from "./types";

export default function useSubscription(
  topic: string | string[],
  options: IClientSubscribeOptions = {} as IClientSubscribeOptions
): IUseSubscription {
  const { client, connectionStatus, parserMethod } =
    useContext<Context>(MqttContext);

  const [message, setMessage] = useState<IMessage | undefined>(undefined);

  // Callback untuk melanggan ke topik dengan delay
  const subscribe = useCallback(async () => {
    if (client?.connected) {
      setTimeout(() => {
        client.subscribe(topic, options, (err) => {
          if (err) {
            console.error("Subscription error:", err);
          }
        });
      }, 100);
    }
  }, [client, options, topic]);

  // Callback untuk membatalkan langganan
  const unsubscribe = useCallback(() => {
    if (client?.connected) {
      client.unsubscribe([topic].flat(), (err: any) => {
        if (err) {
          console.error("Unsubscribe error:", err);
        }
      });
    }
  }, [client, topic]);

  // Callback untuk menangani pesan yang diterima
  const callback = useCallback(
    (receivedTopic: string, receivedMessage: any) => {
      console.log(
        "Received message:",
        receivedTopic,
        receivedMessage.toString()
      );
      if ([topic].flat().some((rTopic) => matches(rTopic, receivedTopic))) {
        let parsedMessage = null;
        try {
          parsedMessage = JSON.parse(receivedMessage.toString());
        } catch (error) {
          console.error("Error parsing JSON:", error);
        }

        setMessage({
          topic: receivedTopic,
          message:
            parserMethod?.(receivedMessage) || receivedMessage.toString(),
          messageParse: parsedMessage,
        });
      }
    },
    [parserMethod, topic]
  );

  // Efek untuk melanggan, membatalkan langganan, dan mendengarkan pesan
  useEffect(() => {
    if (client?.connected) {
      subscribe();

      client.on("message", callback);
    }

    // Batalkan langganan saat `topic` atau `client` berubah
    return () => {
      client?.off("message", callback);
      unsubscribe();
    };
  }, [callback, client, subscribe, unsubscribe, topic]);

  return {
    client,
    topic,
    message,
    connectionStatus,
  };
}
