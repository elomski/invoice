import { useSession, signIn, signOut } from "next-auth/react";

export default function Home() {
  const { data: session } = useSession();

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      {session ? (
        <>
          <h1>Bienvenue, {session.user?.name}!</h1>
          <img src={session.user?.image ?? ""} alt="Avatar" width="100" />
          <p>Email: {session.user?.email}</p>
          <button onClick={() => signOut()}>Se déconnecter</button>
        </>
      ) : (
        <>
          <h1>Bienvenue sur mon app</h1>
          <button onClick={() => signIn("github")}>Se connecter avec GitHub</button>
        </>
      )}
    </div>
  );
}
