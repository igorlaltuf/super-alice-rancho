# As Aventuras de Super Alice no Rancho de Unicórnios

Jogo 3D em português para uma ou duas crianças explorarem o rancho, cuidarem dos animais e descobrirem seis minijogos pelo mapa.

## Como jogar

Baixe [docs/index.html](docs/index.html) pelo botão **Download raw file** do GitHub e abra o arquivo no navegador. O jogo inclui os sons, as vozes e os modelos 3D e funciona sem internet. O progresso fica no navegador do aparelho.

Use as setas ou toque no chão para andar. **Shift** alterna a corrida, **E** interage, **M** abre o mapa e **T** dança. Em dupla, a segunda criança usa **WASD**, **F** para interagir e **Y** para dançar.

## Como atualizar

Com Node.js e npm instalados, execute na raiz do projeto

```sh
cd rancho
npm ci
npm run build
```

O comando atualiza `docs/index.html` e gera uma cópia local em `Rancho-Encantado.html`. Os áudios necessários já estão em `rancho/conversas`. Os créditos e as licenças acompanham o jogo.
