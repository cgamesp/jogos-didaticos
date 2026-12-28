// Seres vivos do vale: o que são, onde vivem e o que se aprende ao observá-los.
// n nome · g grupo · r revestimento · l locomoção · a alimentação · c curiosidade · v velocidade · s salto ao andar · foge distância · raio para observar
export const ANIMAIS={
 vaca:{n:'Vaca',g:'Mamífero',r:'pelos',l:'marcha e corrida',a:'herbívora',c:'Engole a erva quase inteira e mais tarde volta a mastigá-la com calma: é um ruminante.',v:.4,raio:3.6},
 burro:{n:'Burro',g:'Mamífero',r:'pelos',l:'marcha e corrida',a:'herbívoro',c:'As orelhas grandes captam sons distantes e ajudam a libertar calor.',v:.5,raio:3.4},
 porco:{n:'Porco',g:'Mamífero',r:'pelos (cerdas)',l:'marcha',a:'omnívoro',c:'Quase não transpira. Por isso, rebola na lama para se refrescar.',v:.4,raio:3},
 ovelha:{n:'Ovelha',g:'Mamífero',r:'pelos (lã)',l:'marcha e corrida',a:'herbívora',c:'A lã prende ar entre os pelos e mantém o corpo quente no inverno.',v:.5,raio:3},
 galinha:{n:'Galinha',g:'Ave',r:'penas',l:'marcha; voa muito pouco',a:'omnívora (grãos, ervas e insetos)',c:'Não tem dentes: mói os grãos na moela, com a ajuda de pedrinhas que engole.',v:.35,s:.03},
 coelho:{n:'Coelho-bravo',g:'Mamífero',r:'pelos',l:'salto e corrida',a:'herbívoro',c:'As patas de trás são muito mais compridas do que as da frente: servem para saltar.',v:1.1,s:.10,foge:5.5,raio:8.5},
 esquilo:{n:'Esquilo-vermelho',g:'Mamífero',r:'pelos',l:'salto e corrida; trepa',a:'sobretudo sementes e frutos',c:'Usa a cauda para se equilibrar nos ramos e enterra sementes para o inverno.',v:1.1,s:.10,foge:5.5,raio:8.5},
 pato:{n:'Pato-real',g:'Ave',r:'penas',l:'natação, voo e marcha',a:'omnívoro',c:'Tem uma membrana entre os dedos, que funciona como um remo. As penas têm gordura e não se molham.',v:.35,agua:1,raio:6},
 gaivota:{n:'Gaivota',g:'Ave',r:'penas',l:'voo, marcha e natação',a:'sobretudo peixes e outros animais',c:'Plana durante muito tempo quase sem bater as asas, aproveitando o vento.',v:0,raio:4},
 javali:{n:'Javali',g:'Mamífero',r:'pelos',l:'marcha e corrida',a:'omnívoro',c:'Procura bolotas, raízes e minhocas a remexer a terra com o focinho.',v:.6,raio:6},
 ra:{n:'Rã-verde',g:'Anfíbio',r:'pele nua e húmida',l:'salto e natação',a:'carnívora (sobretudo insetos)',c:'Também respira pela pele, que tem de estar sempre húmida.',v:0,raio:2.8},
 raposa:{n:'Raposa',g:'Mamífero',r:'pelos',l:'marcha e corrida',a:'omnívora',c:'Ouve um rato a mexer-se debaixo da terra e salta em cheio sobre ele.',v:1.0,foge:7,raio:10.5},
 corco:{n:'Corço',g:'Mamífero',r:'pelos',l:'marcha, corrida e salto',a:'herbívoro',c:'Só os machos têm hastes. Caem todos os anos e voltam a crescer.',v:.8,foge:8,raio:12},
 ourico:{n:'Ouriço-cacheiro',g:'Mamífero',r:'pelos e espinhos',l:'marcha',a:'sobretudo insetos, caracóis e minhocas',c:'Os espinhos são pelos muito duros. Com perigo por perto, enrola-se numa bola.',v:.18,raio:2.8},
 coruja:{n:'Mocho-d’orelhas',g:'Ave',r:'penas',l:'voo',a:'carnívoro',c:'Aquelas “orelhas” são só penas. Voa quase sem ruído e caça de noite.',v:0,fixo:1,raio:3.4},
 garca:{n:'Garça-real',g:'Ave',r:'penas',l:'marcha e voo',a:'carnívora (peixes e rãs)',c:'As pernas altas deixam-na andar na água sem molhar as penas.',v:0,vau:1,raio:9},
 cegonha:{n:'Cegonha-branca',g:'Ave',r:'penas',l:'voo e marcha',a:'carnívora (insetos, rãs e pequenos animais)',c:'Quase não tem voz: comunica a bater o bico, com um som de castanholas.',v:0,ninho:1,raio:8},
 salamandra:{n:'Salamandra-de-pintas-amarelas',g:'Anfíbio',r:'pele nua e húmida',l:'marcha',a:'carnívora (minhocas e insetos)',c:'As cores vivas são um aviso aos predadores: a pele dela é tóxica.',v:.06,raio:2.4},
 truta:{n:'Truta',g:'Peixe',r:'escamas',l:'natação',a:'carnívora (insetos e pequenos peixes)',c:'Precisa de água fria, limpa e com muito oxigénio. Onde há trutas, o rio está saudável.',salta:1,raio:9}
};
export const ONDE=[['vaca',-103,83],['vaca',-98,86],['burro',-101,87],['burro',150,58],['porco',-89,103],['porco',-87,105.5],['ovelha',-112,70],['ovelha',-106,68],['ovelha',-115,78],['ovelha',178,62],['galinha',-68,88],['galinha',-72,89],['galinha',-66,91],['galinha',-73,94],['coelho',-72,100],['coelho',-80,76],['coelho',58,60],['coelho',-122,92],['coelho',152,40],['coelho',-108,0],
 ['esquilo',-128,-104],['esquilo',-156,-126],['esquilo',-134,-138],['corco',-160,-112],['corco',-155,-108],['corco',-120,-142],['raposa',-122,-124],['raposa',-60,-60],['ourico',-133,-113],['ourico',-114,104],['coruja',-146,-117],['javali',-168,-124],['javali',-171,-121],['salamandra',-131,-122],['salamandra',-10,-133],
 ['pato',118,131],['pato',124,125],['pato',126,132],['ra',113,111],['ra',110,128],['garca',112,133],['garca',31,14],['garca',25,-28],['cegonha',0,0],['truta',26,-20],['truta',37,4],['truta',30.5,24],['truta',35,46],['gaivota',-20,176],['gaivota',26,172],['gaivota',-60,178]];
export const PLANTAS={
 trigo:{n:'Trigo',g:'Erva',c:'É uma gramínea, da família do milho. Com os grãos moídos faz-se a farinha do pão.'},
 papoila:{n:'Papoila',g:'Erva com flor',c:'As pétalas vermelhas duram poucos dias. Cada fruto guarda centenas de sementes minúsculas.'},
 malmequer:{n:'Malmequer',g:'Erva com flor',c:'O que parece uma flor são dezenas de flores muito pequeninas juntas no centro amarelo.'},
 tulipa:{n:'Tulipa',g:'Erva com flor',c:'Passa o inverno debaixo da terra, num bolbo cheio de reservas, tal como a cebola.'},
 lavanda:{n:'Alfazema',g:'Pequeno arbusto',c:'O cheiro atrai as abelhas, que levam o pólen de flor em flor.'},
 laranjeira:{n:'Laranjeira',g:'Árvore',c:'Tem folha persistente: fica verde todo o ano. As laranjas são frutos com sementes.'},
 feto:{n:'Feto',g:'Planta sem flor',c:'Não dá flores nem sementes. Reproduz-se por esporos, que se formam por baixo das folhas.'},
 dedaleira:{n:'Dedaleira',g:'Erva com flor',c:'Tem flores em forma de dedal. É venenosa: vê-se com os olhos, não com as mãos.'},
 amanita:{n:'Amanita-mata-moscas',g:'Fungo (não é uma planta)',c:'É tóxico. Não faz fotossíntese: alimenta-se em parceria com as raízes das árvores.'},
 junco:{n:'Tabua',g:'Planta de zonas húmidas',c:'Os “charutos” castanhos têm milhares de sementes com pelos, que o vento espalha.'},
 lirio:{n:'Lírio-amarelo-dos-pântanos',g:'Erva com flor',c:'Vive com as raízes na água e ajuda a limpá-la.'},
 nenufar:{n:'Nenúfar',g:'Planta aquática',c:'As folhas flutuam e recebem luz à superfície. As raízes estão presas no fundo do charco.'},
 tojo:{n:'Tojo',g:'Arbusto',c:'As folhas são quase só picos: perde pouca água e poucos animais o comem.'},
 urze:{n:'Urze',g:'Arbusto',c:'Gosta de solos pobres e aguenta bem o vento. Dá um mel escuro e perfumado.'},
 dente:{n:'Dente-de-leão',g:'Erva com flor',c:'Cada semente tem o seu para-quedas de pelos. Um sopro de vento leva-as para longe.'},
 vinha:{n:'Videira',g:'Arbusto trepador',c:'As raízes são muito fundas e vão buscar água onde outras plantas não chegam.'},
 milho:{n:'Milho',g:'Erva',c:'Tem raízes finas e em feixe (fasciculadas). Cada barba da espiga está ligada a um grão.'},
 abobora:{n:'Aboboreira',g:'Erva rasteira',c:'A abóbora é um fruto: nasce da flor e tem as sementes lá dentro.'},
 girassol:{n:'Girassol',g:'Erva com flor',c:'Enquanto cresce, vai rodando ao longo do dia, virado para o Sol.'}
};
