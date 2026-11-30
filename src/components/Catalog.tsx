import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import ProductCard from "./ProductCard";
import { fetchProducts } from "@/lib/shop";

const Catalog = () => {
  const { data, isLoading, error } = useQuery({ queryKey: ["products", "public"], queryFn: () => fetchProducts() });
  return (
    <section id="catalogo" className="py-20 bg-background scroll-mt-32">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-accent font-medium text-sm uppercase tracking-[0.2em]">Nossos Arranjos</span>
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-foreground mt-3 mb-4">Coroas de Flores</h2>
          <div className="w-16 h-px bg-accent mx-auto mb-4" />
          <p className="text-muted-foreground leading-relaxed">
            Escolha o modelo, preencha os dados da homenagem e finalize sua encomenda em poucos minutos — a qualquer hora.
          </p>
        </div>
        {isLoading && <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}
        {error && <p className="text-center text-destructive">Não foi possível carregar o catálogo. Atualize a página.</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {data?.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>
    </section>
  );
};

export default Catalog;
