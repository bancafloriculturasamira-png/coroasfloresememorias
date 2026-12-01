import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ShoppingBag } from "lucide-react";
import { coroaImage } from "@/lib/coroaImages";
import { formatPrice, type Product } from "@/lib/shop";

const ProductCard = ({ product }: { product: Product }) => (
  <article className="group bg-card rounded-xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col border border-border/60">
    <Link to={`/encomendar/${product.id}`} className="relative aspect-[4/5] overflow-hidden bg-secondary block">
      <img src={coroaImage(product)} alt={product.name} loading="lazy"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
    </Link>
    <div className="p-6 flex flex-col flex-1 gap-3">
      <h3 className="font-serif text-xl font-semibold text-card-foreground">{product.name}</h3>
      {product.size && <p className="text-xs uppercase tracking-wider text-accent font-medium">Tamanho: {product.size}</p>}
      <p className="text-muted-foreground text-sm leading-relaxed flex-1">{product.description}</p>
      <div className="flex items-end justify-between pt-3 border-t border-border/60">
        <div>
          {product.promo_price ? (<>
            <p className="text-xs font-bold text-destructive uppercase">Promoção · <span className="line-through text-muted-foreground font-normal">{formatPrice(product.price)}</span></p>
            <p className="text-2xl font-serif font-bold text-primary">{formatPrice(product.promo_price)}</p>
          </>) : (<>
            <p className="text-xs text-muted-foreground">A partir de</p>
            <p className="text-2xl font-serif font-bold text-primary">{formatPrice(product.price)}</p>
          </>)}
        </div>
        <Button className="gap-2" asChild>
          <Link to={`/encomendar/${product.id}`}><ShoppingBag className="w-4 h-4" />ENCOMENDAR</Link>
        </Button>
      </div>
    </div>
  </article>
);

export default ProductCard;
