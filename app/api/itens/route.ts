import { GET as getDoacoes, POST as postDoacoes } from "../doacoes/route";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return getDoacoes();
}

export async function POST(req: Request) {
  return postDoacoes(req);
}
