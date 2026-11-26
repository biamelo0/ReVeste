import { NextResponse } from "next/server";
import { GET as validarTokenGet } from "../validar-token/route";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return validarTokenGet(req);
}
