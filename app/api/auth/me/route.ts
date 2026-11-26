import { NextResponse } from "next/server";
import { GET as validarTokenGet } from "../validar-token/route";

export async function GET(req: Request) {
  return validarTokenGet(req);
}
