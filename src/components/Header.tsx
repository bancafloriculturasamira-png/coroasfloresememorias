import { Button } from "@/components/ui/button";
import { Phone, Flower2 } from "lucide-react";

const Header = () => {
  return (
    <header className="fixed top-9 left-0 right-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <a href="/" className="flex items-center gap-2">
            <Flower2 className="w-8 h-8 text-primary" />
            <span className="font-serif text-xl font-bold text-foreground">Flores & Memórias</span>
          </a>

          <nav className="hidden md:flex items-center gap-8">
            <a href="/#catalogo" className="text-muted-foreground hover:text-foreground transition-colors">
              Catálogo
            </a>
            <a href="/#dizeres-faixa" className="text-muted-foreground hover:text-foreground transition-colors">
              Dizeres/faixa
            </a>
            <a href="/#contato" className="text-muted-foreground hover:text-foreground transition-colors">
              Contato
            </a>
            <a href="https://floriculturasamiraflores.offstore.me" className="text-muted-foreground hover:text-foreground transition-colors">
              Presentes
            </a>
          </nav>

          <Button size="sm" className="gap-2" asChild>
            <a href="tel:+5511933758166">
              <Phone className="w-4 h-4" />
              <span className="hidden sm:inline">(11) 93375-8166</span>
              <span className="sm:hidden">Ligar</span>
            </a>
          </Button>
        </div>

        <nav className="flex md:hidden items-center justify-center gap-4 h-11 border-t border-border" aria-label="Menu móvel">
          <a href="/#catalogo" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Catálogo
          </a>
          <a href="/#dizeres-faixa" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Dizeres/faixa
          </a>
          <a href="/#contato" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Contato
          </a>
          <a href="https://floriculturasamiraflores.offstore.me" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Presentes
          </a>
        </nav>
      </div>
    </header>);};

export default Header;