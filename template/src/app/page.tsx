import { greet } from "../greet.ts";

export default function Home() {
  return <main>{greet("世界")}</main>;
}
