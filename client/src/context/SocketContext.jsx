import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";

const SocketContext = createContext(null);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context)
    throw new Error("useSocket doit etre utilise dans un SocketProvider");
  return context;
};

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Connexion unique au serveur Socket.io pour toute l app
    const nouveauSocket = io("http://localhost:5000", {
      withCredentials: true,
    });

    setSocket(nouveauSocket);

    // Nettoyage : on ferme la connexion quand l'app est demontee
    return () => {
      nouveauSocket.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
}
