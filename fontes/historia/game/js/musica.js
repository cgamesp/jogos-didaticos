// A música de cada época, escrita à mão. Cada letra é uma secção; cada sinal vale um tempo curto.
// Número: grau da escala (0 é a nota principal, 7 a oitava). «-» prolonga, «.» cala.
// Percussão: D grave, t médio, k seco, x prato, s chocalho.
const dor=[0,2,3,5,7,9,10],eol=[0,2,3,5,7,8,10],hij=[0,1,4,5,7,8,10],mix=[0,2,4,5,7,9,10],jon=[0,2,4,5,7,9,11],pen=[0,3,5,7,10],fri=[0,1,3,5,7,8,10];
export const MUSICA={
 // harpa suave e um manto de som, devagar: acompanha sem se impor. «r» é a parte das notas que ficam por tocar, para nunca soar igual
 mapa:{p:.46,raiz:174.6,modo:jon,ordem:'ABACDB',v:[
  {i:'harpa',g:.16,r:.15,A:'0 . 2 . 4 . . . 7 . . . 4 . . . ',B:'-2 . 0 . 2 . . . 5 . . . 4 . . . ',C:'-4 . 0 . 3 . . . 5 . . . 3 . . . ',D:'-3 . 1 . 4 . . . 5 . . . 4 . . . '},
  {i:'harpa',g:.075,r:.45,o:1,A:'. . . . . . 2 . . . . . . . 4 . ',B:'. . . . . . 2 . . . . . . . 0 . ',C:'. . . . . . 0 . . . . . . . 2 . ',D:'. . . . . . 1 . . . . . . . -1 . '},
  {i:'manto',g:.044,o:-1,A:'0 - - - - - - - - - - - - - - - ',B:'5 - - - - - - - - - - - - - - - ',C:'3 - - - - - - - - - - - - - - - ',D:'4 - - - - - - - - - - - - - - - '},
  {i:'manto',g:.028,A:'2 - - - - - - - - - - - - - - - ',B:'2 - - - - - - - - - - - - - - - ',C:'0 - - - - - - - - - - - - - - - ',D:'1 - - - - - - - - - - - - - - - '},
  {i:'manto',g:.022,A:'4 - - - - - - - - - - - - - - - ',B:'4 - - - - - - - - - - - - - - - ',C:'5 - - - - - - - - - - - - - - - ',D:'4 - - - - - - - - - - - - - - - '}]},
 // tambor de pele e flauta de osso
 coa:{p:.25,raiz:293.7,modo:pen,ordem:'ABACD',v:[
  {i:'osso',g:.42,A:'0 - - 1 2 - - - - - . . . . . . ',B:'3 - 2 - 3 - - 4 3 - - - - . . . ',C:'2 - - 1 0 - -1 - 0 - - - - - . . ',D:'5 - - - 4 - 3 - 2 - - 1 0 - - - '},
  {i:'perc',g:.75,A:'D . . . . . D . D . . t . . . . ',B:'D . . t . . D . D . . t . t . . ',C:'D . . . . . D . D . . t . . . . ',D:'D . t . D . t . D . t . D t t . '},
  {i:'perc',g:.35,A:'. . s . . . s . . . s . . . s s ',B:'. . s . . . s . . . s . . . s s ',D:'. s . s . s . s . s . s . s s s '}]},
 // flauta de cana, bordão, chocalhos
 antas:{p:.24,raiz:261.6,modo:dor,ordem:'AABA',v:[
  {i:'osso',g:.36,A:'0 - 2 - 4 - 3 2 3 - - 2 0 - - - ',B:'4 - 5 - 6 - 4 - 5 - 4 3 2 - - - '},
  {i:'bordao',g:.20,o:-2,A:'0 - - - - - - - 0 - - - - - - - ',B:'0 - - - - - - - 4 - - - - - - - '},
  {i:'perc',g:.6,A:'D . . t . t . . D . . t . t t . ',B:'D . t . D . t . D . t . D . t t '},
  {i:'perc',g:.3,A:'s . s s s . s s s . s s s . s s ',B:'s . s s s . s s s . s s s . s s '}]},
 // trompa, gaita de foles primitiva, 6/8
 castro:{p:.17,raiz:220,modo:mix,ordem:'ABAB',v:[
  {i:'gaita',g:.24,A:'0 - - 4 - 3 4 - - 5 - 4 3 - 4 2 - 1 2 - - - - . ',B:'7 - - 6 - 5 4 - 5 6 - 4 5 - 4 3 - 1 0 - - - - . '},
  {i:'bordao',g:.17,o:-1,A:'0 - - - - - - - - - - - 0 - - - - - - - - - - - ',B:'0 - - - - - - - - - - - 0 - - - - - - - - - - - '},
  {i:'trompa',g:.24,o:-1,A:'0 - - - - - 4 - - - - - . . . . . . . . . . . . ',B:'. . . . . . . . . . . . 4 - - - - - 0 - - - - - '},
  {i:'perc',g:.65,A:'D . . t . t D . . t . t D . . t . t D . t t . t ',B:'D . . t . t D . . t . t D . . t . t D . t t t t '}]},
 // cítara, aulos e pratos
 roma:{p:.22,raiz:246.9,modo:fri,ordem:'ABAC',v:[
  {i:'lira',g:.5,A:'0 . 2 4 . 2 4 . 3 . 5 3 2 . . . ',B:'4 . 5 6 . 5 4 . 3 . 4 3 1 . . . ',C:'7 . 6 5 . 4 5 . 4 3 2 1 0 . . . '},
  {i:'aulos',g:.20,A:'. . . . . . . . 4 - 5 - 4 - 2 - ',B:'0 - - - 1 - 2 - 3 - - - 1 - - - ',C:'4 - - - 3 - 2 - 1 - 2 1 0 - - - '},
  {i:'lira',g:.4,o:-1,A:'0 . . . 4 . . . 3 . . . 0 . . . ',B:'2 . . . 4 . . . 1 . . . 4 . . . ',C:'3 . . . 2 . . . 1 . . . 0 . . . '},
  {i:'perc',g:.45,A:'D . . . x . . . D . t . x . . . ',B:'D . . . x . . . D . t . x . . . ',C:'D . t . x . t . D . t . x . t t '}]},
 // alaúde árabe e darbuka
 andalus:{p:.19,raiz:220,modo:hij,ordem:'ABACDB',v:[
  {i:'alaude',g:.62,A:'0 . 0 1 2 . 1 0 2 3 4 . 3 2 1 . ',B:'4 . 4 5 4 3 2 . 3 . 2 1 0 . . . ',C:'4 5 6 . 7 . 6 5 4 . 5 4 3 2 1 . ',D:'7 . 7 8 7 6 5 4 5 . 4 3 2 1 0 . '},
  {i:'alaude',g:.42,o:-1,A:'0 . . . . . 0 . 0 . . . 4 . . . ',B:'3 . . . . . 3 . 0 . . . 0 . . . ',C:'0 . . . . . 0 . 3 . . . 1 . . . ',D:'0 . . . . . 0 . 3 . . . 0 . . . '},
  {i:'flauta',g:.22,o:1,C:'0 - - - - - 1 0 -1 - - - -2 - - - ',D:'2 - - - 1 - 0 - 1 - 2 1 0 - - - '},
  {i:'perc',g:.62,A:'D . k . . k D . D . k . k . k k ',B:'D . k . . k D . D . k . k . . . ',C:'D . k . . k D . D . k . k . k k ',D:'D . k k . k D . D k k . k . k k '}]},
 // viola de arco e bordão
 condado:{p:.26,raiz:196,modo:dor,ordem:'ABACA',v:[
  {i:'arco',g:.30,A:'0 - 4 - - 3 4 - 5 - 4 3 2 - - - ',B:'4 - 6 - 7 - 6 5 4 - 5 4 3 - - - ',C:'7 - - 6 5 - 4 - 3 - 2 1 0 - - - '},
  {i:'bordao',g:.22,o:-1,A:'0 - - - - - - - 0 - - - - - - - ',B:'0 - - - - - - - 3 - - - - - - - ',C:'0 - - - - - - - 0 - - - - - - - '},
  {i:'perc',g:.5,A:'D . . . t . . . D . . t . . t . ',B:'D . . . t . . . D . . t . . t . ',C:'D . . t . . D . D . t . D . . . '}]},
 // cantiga: alaúde, flauta e adufe
 dinis:{p:.20,raiz:261.6,modo:mix,ordem:'AABBC',v:[
  {i:'flauta',g:.32,A:'4 - 4 5 - 4 3 - 2 3 - 4 2 - - . 0 - ',B:'7 - 7 6 - 5 4 - 5 6 - 5 4 - - 3 2 - ',C:'4 - 3 2 - 1 2 - 3 1 - 0 0 - - - - - '},
  {i:'alaude',g:.45,o:-1,A:'0 . 4 7 . 4 0 . 4 6 . 3 0 . 4 7 . . ',B:'0 . 4 7 . 4 3 . 5 7 . 5 4 . 1 6 . . ',C:'0 . 4 7 . 4 4 . 1 6 . 4 0 . 4 7 . . '},
  {i:'perc',g:.5,A:'D . t D . t D . t D t t D . t D . t ',B:'D . t D . t D . t D t t D . t D . t ',C:'D . t D . t D . t D t t D . t D . . '}]},
 // tambores de guerra e charamelas
 avis:{p:.21,raiz:220,modo:dor,ordem:'IABAC',v:[
  {i:'charamela',g:.22,A:'0 - 0 2 3 - 2 0 4 - - - 3 2 0 - ',B:'4 - 4 5 6 - 5 4 7 - - - 6 - 4 - ',C:'7 - 6 5 4 - 3 2 3 - 1 - 0 - - - '},
  {i:'trompa',g:.22,o:-1,I:'0 - - - - - - - 4 - - - 0 - - - ',A:'0 - - - - - - - 4 - - - 0 - - - ',B:'2 - - - - - - - 4 - - - 6 - 4 - ',C:'0 - - - 3 - - - 4 - - - 0 - - - '},
  {i:'perc',g:.8,I:'D . . D D . t . D . . D D . t t ',A:'D . . D D . t . D . . D D . t t ',B:'D . . D D . t . D . D . D t t t ',C:'D . . D D . t . D . D . D . . . '}]},
 // viola de mão com balanço de mar
 lagos:{p:.21,raiz:196,modo:eol,ordem:'ABACD',v:[
  {i:'viola',g:.5,A:'0 2 4 7 4 2 0 2 4 7 4 2 ',B:'-2 1 3 5 3 1 -2 1 3 5 3 1 ',C:'-4 0 3 5 3 0 -3 1 4 6 4 1 ',D:'-3 1 4 6 4 1 0 2 4 7 . . '},
  {i:'flauta',g:.26,o:1,A:'4 - - - - 2 3 - - - - - ',B:'3 - - - - 1 2 - - - - - ',C:'0 - - 1 - 2 1 - - - - - ',D:'1 - - 0 - -1 0 - - - - - '},
  {i:'arco',g:.13,o:-1,A:'0 - - - - - 0 - - - - - ',B:'-2 - - - - - -2 - - - - - ',C:'-4 - - - - - -3 - - - - - ',D:'-3 - - - - - 0 - - - - - '}]},
 // pavana: violas de arco e tambor
 belem:{p:.24,raiz:196,modo:jon,ordem:'AABBC',v:[
  {i:'arco',g:.24,A:'4 - - - 4 - 5 - 4 - 3 - 2 - - - ',B:'6 - - - 7 - 6 - 5 - 4 - 4 - - - ',C:'2 - 3 - 4 - 2 - 1 - - 0 0 - - - '},
  {i:'arco',g:.17,A:'2 - - - 2 - 3 - 2 - 1 - 0 - - - ',B:'4 - - - 5 - 4 - 3 - 1 - 2 - - - ',C:'0 - 1 - 2 - 0 - -1 - - -2 0 - - - '},
  {i:'arco',g:.20,o:-1,A:'0 - - - 0 - 3 - 0 - 4 - 0 - - - ',B:'2 - - - 5 - 2 - 3 - 4 - 0 - - - ',C:'5 - 3 - 0 - 5 - 4 - - - 0 - - - '},
  {i:'viola',g:.38,A:'0 . 4 . 7 . 4 . 0 . 4 . 7 4 2 . ',B:'2 . 4 . 5 . 9 . 3 . 5 . 7 4 2 . ',C:'5 . 7 . 4 . 7 . 4 . 6 . 7 . . . '},
  {i:'perc',g:.55,A:'D . . . t . t . D . . . t . . . ',B:'D . . . t . t . D . . . t . . . ',C:'D . . . t . t . D . t . D . . . '}]},
 // cravo barroco
 restauro:{p:.17,raiz:261.6,modo:jon,ordem:'ABACDB',v:[
  {i:'cravo',g:.42,A:'0 2 4 7 6 4 5 3 4 2 3 1 2 . 0 . ',B:'4 6 8 7 6 5 4 6 5 3 4 2 1 . 4 . ',C:'5 7 9 7 8 6 7 5 6 4 5 3 4 . 2 . ',D:'7 6 5 4 5 4 3 2 3 2 1 0 -1 1 0 . '},
  {i:'cravo',g:.34,o:-1,A:'0 . . . 4 . . . 2 . . . 0 . 4 . ',B:'2 . . . 4 . . . 1 . . . 4 . -3 . ',C:'3 . . . 1 . . . 2 . . . 5 . . . ',D:'0 . . . 3 . . . 4 . . . 0 . . . '},
  {i:'arco',g:.13,o:-1,A:'0 - - - 4 - - - 2 - - - 0 - - - ',B:'2 - - - 4 - - - 1 - - - 4 - - - ',C:'3 - - - 1 - - - 2 - - - 5 - - - ',D:'0 - - - 3 - - - 4 - - - 0 - - - '}]}
};
