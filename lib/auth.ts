import { authOptions } from "@/app/api/auth/route";
import { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth";
// import { authOptions } from "./authOptions"; 

export async function getSessionServer(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return await getServerSession(req, res, authOptions);
}



// import { getServerSession } from "next-auth";
// import { NextApiRequest, NextApiResponse } from "next";
// import { authOptions } from "@/app/api/auth/route";
// // import { authOptions } from "app/api/auth/[...nextauth]/route.ts";

// export async function getSessionServer(req: NextApiRequest, res: NextApiResponse) {
//   return await getServerSession(req, res, authOptions);
// }

