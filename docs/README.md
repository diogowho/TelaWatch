# Docs (relatório + manual de utilizador)

Escritos em [Typst](https://typst.app). Com [Nix](https://nixos.org) instalado:

```bash
cd docs
nix-shell                          # inicia uma shell com typst na $PATH
typst compile relatorio.typ        # gera relatorio.pdf
typst compile manual.typ           # gera manual.pdf
```

Sem Nix: `typst compile relatorio.typ` diretamente, se tiveres o Typst instalado.

Screenshots vão para `docs/figuras/` e substitui as caixas cinzentas nos `.typ`.
