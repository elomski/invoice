// import { GetServerSideProps } from "next";
// import { getSessionServer } from "@/lib/auth";
// import { NextApiRequest, NextApiResponse } from "next";

// export default function Dashboard({ user }: { user: any }) {
//   return (
//     <div style={{ textAlign: "center", marginTop: "50px" }}>
//       <h1>Dashboard</h1>
//       <p>Bienvenue, {user?.name}!</p>
//     </div>
//   );
// }

// export const getServerSideProps: GetServerSideProps = async (context) => {
//   const { req, res } = context as { req: NextApiRequest; res: NextApiResponse }; // ✅ Correction ici

//   const session = await getSessionServer(req, res);

//   if (!session) {
//     return {
//       redirect: {
//         destination: "/signin",
//         permanent: false,
//       },
//     };
//   }

//   return {
//     props: { user: session.user },
//   };
// };





import { GetServerSidePropsContext } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/route";
// import { authOptions } from "@/lib/authOptions";

export default function Dashboard({ user }: { user: any }) {
  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>Dashboard</h1>
      <p>Bienvenue, {user?.name}!</p>
    </div>
  );
}

export const getServerSideProps = async (context: GetServerSidePropsContext) => {
  const session = await getServerSession(context.req, context.res, authOptions);

  if (!session) {
    return {
      redirect: {
        destination: "/signin",
        permanent: false,
      },
    };
  }

  return {
    props: { user: session.user },
  };
};
