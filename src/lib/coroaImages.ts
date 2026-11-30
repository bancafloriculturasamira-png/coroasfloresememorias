import imperial from "@/assets/coroa-imperial.jpg";
import serenidade from "@/assets/coroa-serenidade.jpg";
import saudade from "@/assets/coroa-saudade.jpg";
import celestial from "@/assets/coroa-celestial.jpg";
import gratidao from "@/assets/coroa-gratidao.jpg";
import eternidade from "@/assets/coroa-eternidade.jpg";
import pazEterna from "@/assets/coroa-paz-eterna.jpg";
import nobreza from "@/assets/coroa-nobreza.jpg";
import majestade from "@/assets/coroa-majestade.jpg";
import esperanca from "@/assets/coroa-esperanca.jpg";
import harmonia from "@/assets/coroa-harmonia.jpg";
import dignidade from "@/assets/coroa-dignidade.jpg";
import pureza from "@/assets/coroa-pureza.jpg";
import resplendor from "@/assets/coroa-resplendor.jpg";
import ternura from "@/assets/coroa-ternura.jpg";
import gloria from "@/assets/coroa-gloria.jpg";
import carinho from "@/assets/coroa-carinho.jpg.asset.json";
import afeto from "@/assets/coroa-afeto.jpg.asset.json";

const MAP: Record<string, string> = {
  imperial, serenidade, saudade, celestial, gratidao, eternidade, "paz-eterna": pazEterna,
  nobreza, majestade, esperanca, harmonia, dignidade, pureza, resplendor, ternura, gloria,
  carinho: carinho.url, afeto: afeto.url,
};

export const coroaImage = (p: { image_url?: string | null; image_key?: string | null }) =>
  p.image_url || (p.image_key ? MAP[p.image_key] : undefined) || "/placeholder.svg";

/** Absolute URL for sharing in messages */
export const absoluteImage = (src: string) => (src.startsWith("http") ? src : `${window.location.origin}${src}`);
