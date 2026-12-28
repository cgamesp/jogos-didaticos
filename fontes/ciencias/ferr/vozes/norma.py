import re
U='zero um dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze dezasseis dezassete dezoito dezanove'.split()
D='_ _ vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'.split();C='_ cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos'.split()
def ext(n):
    if n<20:return U[n]
    if n<100:return D[n//10]+(' e '+U[n%10] if n%10 else '')
    if n==100:return 'cem'
    if n<1000:return C[n//100]+(' e '+ext(n%100) if n%100 else '')
    m,r=divmod(n,1000);return ('mil' if m==1 else ext(m)+' mil')+((' e ' if r<=100 or r%100==0 else ' ')+ext(r) if r else '')
ORD={'I':'primeiro','II':'segundo','III':'terceiro','IV':'quarto','VII':'sétimo'}
ROM={'XII':12,'XIII':13,'XVII':17,'VIII':8,'IV':4,'X':10}
FEM='Catarina|Constança|Filipa|Isabel|Luísa|Maria|Teresa|Brites'
# como se diz cada nome que a voz leria mal
NOMES={'lince-ibérico':'lince ibérico','cianobactéria':'ciano-bactéria','Este':'Êste','este':'êste','Estes':'Êstes','estes':'êstes','Neste':'Nêste','neste':'nêste','Nestes':'Nêstes','nestes':'nêstes','Esse':'Êsse','esse':'êsse','Esses':'Êsses','esses':'êsses','Nesse':'Nêsse','nesse':'nêsse','pressa':'préssa','Depressa':'Depréssa','depressa':'depréssa','Porque':'Purque','porque':'purque','corte inglesa':'côrte inglesa','Cortes':'Côrtes','troço':'trôço','sobreiro':'subrêiro','queixou':'keixou','às':'ás','Às':'Ás','Ingleses':'Inglêses','ingleses':'inglêses','camponeses':'camponêses','quente':'quênte','quentes':'quêntes','quinze':'kinze','Quinze':'Kinze','Quem':'Queim','quem':'queim','Nari':'Nári','Tariq':'Tárik','Jabal':'Jábal','Bracara':'Brácara','Mondego':'Mondêgo','Restelo':'Restêlo','Arguim':'Arghim','Riba-Coa':'Riba-Côa','az-zulayj':'azuláij','Psst':'Psiu','Chhh':'Chiu','governo Silves':'govérno Silves','de cor':'de cór','suq':'suque','Mutamid':'Mutamíd'}
def norma(t,menina='Íris',cao='Floco'):
    t=t.replace('{menina}',menina).replace('{cao}',cao)
    t=re.sub(r'\s*°C',' graus',t).replace('Sr. ','Senhor ').replace('Shhh','Chiu').replace('14 °','14 graus')
    t=t.replace('tens 1 de 9','tens uma de nove').replace('tens 2 de 9','tens duas de nove').replace('de que mais gosto','de que mais gósto')
    t=t.replace('XII milhas','Doze milhas').replace('faltam XII','faltam doze').replace('cada I vale','cada i vale').replace('VII é que','Vê, i, i, é que').replace('XXII, com dois X','xis, xis, i, i, com dois xis').replace('um X,','um xis,').replace('X vale','O xis vale')
    t=re.sub(r'século ([XVI]+)\b',lambda m:'século '+ext(ROM[m[1]]),t)
    t=re.sub(r'(Afonso|Fernando|Filipe|João|Manuel) ([IV]+)\b',lambda m:m[1]+' '+ORD[m[2]],t)
    t=re.sub(r'\bD\. (?=('+FEM+'))','Dona ',t);t=re.sub(r'\bD\. ','Dom ',t);t=re.sub(r'\b[Aa]o? 1 de|\bdia 1 de|\b(A|a|Paço,) 1 de',lambda m:m[0].replace('1','um'),t)
    t=re.sub(r'a\.C\.(?=\s*($|[A-ZÀ-Ý]))','antes de Cristo.',t).replace('a.C.','antes de Cristo').replace('d.C.','depois de Cristo')
    t=re.sub(r'(\d) km\b',r'\1 quilómetros',t);t=re.sub(r'(?<=\d) (?=\d{3}\b)','',t);t=re.sub(r'\d+',lambda m:ext(int(m[0])),t)
    t=t.replace('«','').replace('»','').replace('…','...').replace('El-Rei','El Rei')
    for a,b in NOMES.items():t=re.sub(r'(?<![\w])'+a+r'(?![\w])',b,t)
    return re.sub(r'\s+',' ',t).strip()
