import { signIn } from "next-auth/react";

export default function SignIn() {
  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>Connexion</h1>
      <button onClick={() => signIn("github")}>Se connecter avec GitHub</button>
    </div>
  );
}
