let cart = []; // variavel do carrinho de compras
let modalQt = 1; // quantidade inicial no modal
let modalKey = 0; // chave da pizza selecionada

const c = (el)=> document.querySelector(el); // funcao para selecionar um elemento
const cs = (el) => document.querySelectorAll(el); // funcao para selecionar varios elementos

// listagem das pizzas
pizzaJson.map((item, index)=>{ // percorre o array de pizzas
    let pizzaItem = c('.models .pizza-item').cloneNode(true); // clona o modelo html da pizza

    pizzaItem.setAttribute('data-key', index); // seta o index da pizza no atributo data-key
    pizzaItem.querySelector('.pizza-item--img img').src = item.img; // adiciona a imagem da pizza
    pizzaItem.querySelector('.pizza-item--name').innerHTML = item.name; // adiciona o nome da pizza
    pizzaItem.querySelector('.pizza-item--desc').innerHTML = item.description; // adiciona a descricao da pizza
    pizzaItem.querySelector('.pizza-item--price').innerHTML = `R$ ${item.price.toFixed(2)}`; // adiciona o preco formatado
    
    pizzaItem.querySelector('a').addEventListener('click', (e)=>{ // evento de clique na pizza
        e.preventDefault(); // previne a acao padrao de atualizar a tela

        let key = e.target.closest('.pizza-item').getAttribute('data-key'); // pega a chave da pizza clicada
        modalQt = 1; // reseta a quantidade do modal para 1
        modalKey = key; // define qual pizza esta no modal

        c('.pizzaBig img').src = pizzaJson[key].img; // imagem grande no modal
        c('.pizzaInfo h1').innerHTML = pizzaJson[key].name; // nome no modal
        c('.pizzaInfo--desc').innerHTML = pizzaJson[key].description; // descricao no modal
        c('.pizzaInfo--actualPrice').innerHTML = `R$ ${pizzaJson[key].price.toFixed(2)}`; // preco no modal
        c('.pizzaInfo--size.selected').classList.remove('selected'); // remove a selecao de tamanho anterior
        
        cs('.pizzaInfo--size').forEach((size, sizeIndex)=>{ // percorre os tamanhos
            if(sizeIndex == 2){ // se for o tamanho grande
                size.classList.add('selected'); // deixa selecionado por padrao
            }
            size.setAttribute('data-key', sizeIndex); // CORRECAO: adiciona o data-key para o tamanho funcionar
            size.querySelector('span').innerHTML = pizzaJson[key].sizes[sizeIndex]; // poe o texto do tamanho
        });

        c('.pizzaInfo--qt').innerHTML = modalQt; // mostra a quantidade no modal

        c('.pizzaWindowArea').style.opacity = 0; // deixa o modal transparente
        c('.pizzaWindowArea').style.display = 'flex'; // muda o display para aparecer
        setTimeout(() => { // espera um pouquinho para animacao
            c('.pizzaWindowArea').style.opacity = 1; // deixa o modal visivel
        }, 200); // tempo da transicao
    });

    c('.pizza-area').append( pizzaItem ); // adiciona a pizza na area da tela
});

// eventos do modal
function closeModal() { // funcao para fechar o modal
    c('.pizzaWindowArea').style.opacity = 0; // deixa transparente
    setTimeout(()=>{ // espera a animacao
        c('.pizzaWindowArea').style.display = 'none'; // remove da tela
    }, 500); // tempo de espera
}

cs('.pizzaInfo--cancelButton, .pizzaInfo--cancelMobileButton').forEach((item)=>{ // botoes de cancelar
    item.addEventListener('click', closeModal); // adiciona evento de fechar
});

c('.pizzaInfo--qtmenos').addEventListener('click', ()=>{ // botao de diminuir quantidade
    if(modalQt > 1){ // so diminui se for maior que 1
      modalQt--; // diminui a quantidade
      c('.pizzaInfo--qt').innerHTML = modalQt; // atualiza na tela
    }
});

c('.pizzaInfo--qtmais').addEventListener('click', ()=>{ // botao de aumentar quantidade
    modalQt++; // aumenta a quantidade
    c('.pizzaInfo--qt').innerHTML = modalQt; // atualiza na tela
});

cs('.pizzaInfo--size').forEach((size, sizeIndex)=>{ // botoes de tamanho
    size.addEventListener('click', (e)=>{ // evento de clique no tamanho
        c('.pizzaInfo--size.selected').classList.remove('selected'); // remove selecao anterior
        size.classList.add('selected'); // seleciona o novo tamanho
    });
});

c('.pizzaInfo--addButton').addEventListener('click', ()=>{ // botao de adicionar ao carrinho
    // pega o tamanho selecionado convertendo para numero
    let size = parseInt(c('.pizzaInfo--size.selected').getAttribute('data-key'));
    
    let identifier = pizzaJson[modalKey].id + '@' + size; // cria um identificador unico (id + tamanho)
    let key = cart.findIndex((item)=> item.identifier == identifier); // verifica se ja tem no carrinho

    if(key > -1) { // se ja tiver no carrinho
        cart[key].qt += modalQt; // so aumenta a quantidade
    } else { // se nao tiver
        cart.push({ // adiciona novo objeto no array
            identifier, // identificador
            id: pizzaJson[modalKey].id, // id da pizza
            size, // tamanho escolhido
            qt: modalQt // quantidade escolhida
        });
    }

    updateCart(); // atualiza o carrinho visualmente
    closeModal(); // fecha o modal
});

c('.menu-openner').addEventListener('click', ()=>{ // botao de abrir menu no mobile
    if(cart.length > 0){ // se tiver itens no carrinho
        c('aside').style.left = '0'; // CORRECAO: forca o menu a aparecer
    }
});

c('.menu-closer').addEventListener('click', ()=>{ // botao de fechar menu no mobile
    c('aside').style.left = '100vw'; // joga o menu para fora da tela
});

function updateCart(){ // funcao que atualiza o carrinho
    c('.menu-openner span').innerHTML = cart.length; // atualiza numero no icone do mobile

    if(cart.length > 0){ // se tiver itens
        c('aside').classList.add('show'); // mostra a barra lateral
        c('.cart').innerHTML = ''; // limpa a lista visual do carrinho

        let subtotal = 0; // variavel de subtotal
        let desconto = 0; // variavel de desconto
        let total = 0; // variavel de total

        for(let i in cart){ // loop nos itens do carrinho
            let pizzaItem = pizzaJson.find((item)=> item.id == cart[i].id); // pega os dados da pizza
            subtotal += pizzaItem.price * cart[i].qt; // calcula o preco vezes quantidade

            let cartItem = c('.cart--item').cloneNode(true); // clona o item do modelo

            let pizzaSizeName; // variavel para nome do tamanho
            switch(cart[i].size){ // verifica qual o tamanho
                case 0:
                    pizzaSizeName = 'P'; // tamanho p
                    break;
                case 1:
                    pizzaSizeName = 'M'; // tamanho m
                    break;
                case 2:
                    pizzaSizeName = 'G'; // tamanho g
                    break;
            }

            let pizzaName = `${pizzaItem.name} (${pizzaSizeName})`; // monta o nome com tamanho

            cartItem.querySelector('img').src = pizzaItem.img; // imagem no carrinho
            cartItem.querySelector('.cart--item-nome').innerHTML = pizzaName; // nome no carrinho
            cartItem.querySelector('.cart--item--qt').innerHTML = cart[i].qt; // quantidade no carrinho
            
            cartItem.querySelector('.cart--item-qtmenos').addEventListener('click', ()=>{ // diminuir no carrinho
                if(cart[i].qt > 1){ // se for maior que 1
                    cart[i].qt--; // diminui
                } else { // se for 1
                    cart.splice(i, 1); // remove do array
                }
                updateCart(); // atualiza tela novamente
            });
            
            cartItem.querySelector('.cart--item-qtmais').addEventListener('click', ()=>{ // aumentar no carrinho
                cart[i].qt++; // aumenta
                updateCart(); // atualiza tela novamente
            });

            c('.cart').append(cartItem); // adiciona o item na div do carrinho
        }

        desconto = subtotal * 0.1; // calcula 10% de desconto
        total = subtotal - desconto; // calcula o total

        c('.subtotal span:last-child').innerHTML = `R$ ${subtotal.toFixed(2)}`; // exibe subtotal
        c('.desconto span:last-child').innerHTML = `R$ ${desconto.toFixed(2)}`; // exibe desconto
        c('.total span:last-child').innerHTML = `R$ ${total.toFixed(2)}`; // exibe total

    } else { // se o carrinho estiver vazio
        c('aside').classList.remove('show'); // remove a classe show
        c('aside').style.left = '100vw'; // fecha o menu mobile forcadamente
    }
}