"""Gerador de formas verbais do português a partir do infinitivo (regras de conjugação).

conjugar(inf) -> {forma: {etiquetas}}
Etiquetas: 'fin' (forma finita/conjugada), 'inf' (infinitivo, pessoal ou impessoal),
'ger' (gerúndio), 'part' (particípio).
"""
import re

# ── Desinências regulares por conjugação ────────────────────────────────
# R = radical (infinitivo sem -ar/-er/-ir)
DES = {
    'ar': {
        'pi':  ['o', 'as', 'a', 'amos', 'ais', 'am'],
        'pp':  ['ei', 'aste', 'ou', 'amos', 'astes', 'aram'],
        'ii':  ['ava', 'avas', 'ava', 'ávamos', 'áveis', 'avam'],
        'mq':  ['ara', 'aras', 'ara', 'áramos', 'áreis', 'aram'],
        'fp':  ['arei', 'arás', 'ará', 'aremos', 'areis', 'arão'],
        'fpt': ['aria', 'arias', 'aria', 'aríamos', 'aríeis', 'ariam'],
        'sp':  ['e', 'es', 'e', 'emos', 'eis', 'em'],
        'si':  ['asse', 'asses', 'asse', 'ássemos', 'ásseis', 'assem'],
        'sf':  ['ar', 'ares', 'ar', 'armos', 'ardes', 'arem'],
        'imp': ['ai'],
    },
    'er': {
        'pi':  ['o', 'es', 'e', 'emos', 'eis', 'em'],
        'pp':  ['i', 'este', 'eu', 'emos', 'estes', 'eram'],
        'ii':  ['ia', 'ias', 'ia', 'íamos', 'íeis', 'iam'],
        'mq':  ['era', 'eras', 'era', 'êramos', 'êreis', 'eram'],
        'fp':  ['erei', 'erás', 'erá', 'eremos', 'ereis', 'erão'],
        'fpt': ['eria', 'erias', 'eria', 'eríamos', 'eríeis', 'eriam'],
        'sp':  ['a', 'as', 'a', 'amos', 'ais', 'am'],
        'si':  ['esse', 'esses', 'esse', 'êssemos', 'êsseis', 'essem'],
        'sf':  ['er', 'eres', 'er', 'ermos', 'erdes', 'erem'],
        'imp': ['ei'],
    },
    'ir': {
        'pi':  ['o', 'es', 'e', 'imos', 'is', 'em'],
        'pp':  ['i', 'iste', 'iu', 'imos', 'istes', 'iram'],
        'ii':  ['ia', 'ias', 'ia', 'íamos', 'íeis', 'iam'],
        'mq':  ['ira', 'iras', 'ira', 'íramos', 'íreis', 'iram'],
        'fp':  ['irei', 'irás', 'irá', 'iremos', 'ireis', 'irão'],
        'fpt': ['iria', 'irias', 'iria', 'iríamos', 'iríeis', 'iriam'],
        'sp':  ['a', 'as', 'a', 'amos', 'ais', 'am'],
        'si':  ['isse', 'isses', 'isse', 'íssemos', 'ísseis', 'issem'],
        'sf':  ['ir', 'ires', 'ir', 'irmos', 'irdes', 'irem'],
        'imp': ['i'],
    },
}
NOMINAIS = {'ar': ('ando', 'ado'), 'er': ('endo', 'ido'), 'ir': ('indo', 'ido')}


def _ortografia(radical, des, conj):
    """Ajustes de grafia para manter o som do radical antes da desinência."""
    v = des[:1]
    frente = v in ('e', 'é', 'ê', 'i', 'í')
    if conj == 'ar' and frente:                       # ficar → fique, pagar → pague, começar → comece
        if radical.endswith('c'): return radical[:-1] + 'qu'
        if radical.endswith('g'): return radical[:-1] + 'gu'
        if radical.endswith('ç'): return radical[:-1] + 'c'
    if conj in ('er', 'ir') and not frente:           # conhecer → conheço, proteger → protejo, seguir → sigo
        if radical.endswith('c'): return radical[:-1] + 'ç'
        if radical.endswith('g'): return radical[:-1] + 'j'
        if radical.endswith('gu'): return radical[:-1]
        if radical.endswith('qu'): return radical[:-2] + 'c'
    return radical


def _alternancia_ir(radical, conj):
    """Radicais alternativos de verbos em -ir: sentir → sint-, dormir → durm-, subir → sob-."""
    alt = {}
    if conj != 'ir':
        return alt
    dig = radical.endswith(('gu', 'qu'))              # seguir: o u de "gu" não é vogal
    m = re.search(r'([eou])([^aeiouáéíóúâêôãõ]*)$', radical[:-1] if dig else radical)
    if not m:
        return alt
    v, resto = m.group(1), m.group(2) + ('u' if dig else '')
    base = radical[:m.start(1)]
    if v == 'e': alt['1s'] = base + 'i' + resto       # sinto, sinta, visto, repito
    if v == 'o': alt['1s'] = base + 'u' + resto       # durmo, cubro, engulo
    if v == 'u': alt['3s'] = base + 'o' + resto       # sobe, foge, consome
    return alt


PART_IRR = {'abrir': 'aberto', 'cobrir': 'coberto', 'screver': 'scrito', 'pagar': 'pago', 'ganhar': 'ganho',
            'gastar': 'gasto', 'aceitar': 'aceito', 'eleger': 'eleito', 'entregar': 'entregue', 'imprimir': 'impresso',
            'prender': 'preso', 'acender': 'aceso', 'soltar': 'solto', 'morrer': 'morto', 'extinguir': 'extinto',
            'limpar': 'limpo', 'fritar': 'frito', 'suspender': 'suspenso', 'expulsar': 'expulso', 'romper': 'roto',
            'salvar': 'salvo', 'benzer': 'bento', 'isentar': 'isento', 'omitir': 'omisso', 'emergir': 'emerso',
            'imergir': 'imerso', 'submergir': 'submerso', 'dispersar': 'disperso', 'enxugar': 'enxuto', 'pegar': 'pego',
            'chegar': 'chego', 'tingir': 'tinto', 'distinguir': 'distinto', 'corromper': 'corrupto', 'inserir': 'inserto',
            'incluir': 'incluso', 'concluir': 'concluso', 'expressar': 'expresso', 'exprimir': 'expresso',
            'despertar': 'desperto', 'juntar': 'junto', 'secar': 'seco', 'vagar': 'vago', 'fartar': 'farto'}


def _regular(inf):
    formas = {}
    def add(f, et): formas.setdefault(f, set()).add(et)
    conj = inf[-2:]
    if conj not in DES:
        return formas
    R = inf[:-2]
    for tempo, lista in DES[conj].items():
        for i, d in enumerate(lista):
            et = 'inf' if tempo == 'sf' else 'fin'
            add(_ortografia(R, d, conj) + d, et)
    for d in ('a', 'e', 'em'):                        # imperativo = presentes, já gerados
        add(_ortografia(R, d, conj) + d, 'fin')
    ger, part = NOMINAIS[conj]
    add(R + ger, 'ger')
    for s in ('', 's'):
        add(R + part + s, 'part')
        add(R + part[:-1] + 'a' + s, 'part')
    if conj == 'ir' and R and R[-1] in 'aeiou' and not R.endswith(('gu', 'qu')):          # incluía, incluído, saímos, construíram (sem acento seria erro)
        for f, e in list(formas.items()):
            d = f[len(R):] if f.startswith(R) else ''
            if d.startswith('i') and d not in ('iu', 'ir', 'indo', 'is', 'i', 'ires', 'irem', 'irmos', 'irdes',
                                               'irei', 'irás', 'irá', 'iremos', 'ireis', 'irão',
                                               'iria', 'irias', 'iríamos', 'iríeis', 'iriam'):
                del formas[f]
                add(R + 'í' + d[1:], next(iter(e)))
        add(R + 'í', 'fin')
    if inf.endswith('uzir'):                              # traduz, conduz, produz
        add(R, 'fin')
    for suf, part in PART_IRR.items():
        if inf.endswith(suf):
            p = inf[:-len(suf)] + part
            for f in (p, p[:-1] + 'a', p + 's', p[:-1] + 'as') if part.endswith('o') else (p, p + 's'):
                add(f, 'part')
    alt = _alternancia_ir(R, conj)
    if '1s' in alt:                                   # 1ª sing. do presente e todo o subjuntivo presente
        a = alt['1s']
        formas.pop(_ortografia(R, 'o', conj) + 'o', None)       # consego ✗ → consigo
        for d in DES[conj]['sp']:
            if d not in ('es', 'e', 'em'):
                formas.pop(_ortografia(R, d, conj) + d, None)
        add(_ortografia(a, 'o', conj) + 'o', 'fin')
        for d in DES[conj]['sp']:
            add(_ortografia(a, d, conj) + d, 'fin')
    if '3s' in alt:                                   # sobes, sobe, sobem
        for d in ('es', 'e', 'em'):
            add(alt['3s'] + d, 'fin')
    # -ear: passear → passeio, passeias, passeia, passeiam, passeie
    if inf.endswith('ear'):
        r = R[:-1] + 'ei'
        for d in ('o', 'as', 'a', 'am', 'e', 'es', 'em'):
            formas.pop(R + d, None)                   # freo/free ✗ → freio/freie
        for d in ('o', 'as', 'a', 'am', 'e', 'es', 'em'):
            add(r + d, 'fin')
    # -iar do tipo odiar/ansiar/remediar/mediar/incendiar → odeio
    if inf in ('odiar', 'ansiar', 'remediar', 'mediar', 'incendiar', 'intermediar'):
        r = R[:-1] + 'ei'
        for d in ('o', 'as', 'a', 'am', 'e', 'es', 'em'):
            add(r + d, 'fin')
    # -uir: construir → constróis, constrói; atribuir → atribuis, atribui
    if inf.endswith('uir') and not inf.endswith(('guir', 'quir')):
        for f in (R + 'is', R + 'i', R + 'í', R + 'ís'):
            add(f, 'fin')
        if inf.endswith(('struir',)):
            for f in (R[:-1] + 'óis', R[:-1] + 'ói', R[:-1] + 'oem'):
                add(f, 'fin')
    # -air: sair → saio, sais, sai, saímos; cair, trair, atrair, distrair
    if inf.endswith('air'):
        for d in ('o', 'a', 'as', 'amos', 'ais', 'am'):
            formas.pop(R + d, None)                   # sao/saa ✗ → saio/saia
        for f in (R + 'io', R + 'is', R + 'i', R + 'ímos', R + 'ís', R + 'em', R + 'ia', R + 'ias',
                  R + 'iamos', R + 'iam', R + 'í', R + 'íste', R + 'iu', R + 'íram', R + 'íra',
                  R + 'ísse', R + 'íssemos', R + 'íssem', R + 'indo', R + 'ído', R + 'ída', R + 'ídos', R + 'ídas',
                  R + 'ír', R + 'íres', R + 'írem'):
            add(f, 'part' if 'íd' in f else 'ger' if f.endswith('indo') else 'fin')
    return formas


# ── Irregulares: formas "raiz" de cada verbo e famílias por prefixo ─────
IRR = {
    'ser':    'sou és é somos sois são fui foste foi fomos fostes foram era eras éramos éreis eram fora foras fôramos fôreis serei serás será seremos sereis serão seria serias seríamos seríeis seriam seja sejas sejamos sejais sejam fosse fosses fôssemos fôsseis fossem for fores formos fordes forem sê sede sendo sido',
    'estar':  'estou estás está estamos estais estão estive estiveste esteve estivemos estivestes estiveram estava estavas estávamos estáveis estavam estivera estiveras estivéramos estivéreis estarei estarás estará estaremos estareis estarão estaria estarias estaríamos estaríeis estariam esteja estejas estejamos estejais estejam estivesse estivesses estivéssemos estivésseis estivessem estiver estiveres estivermos estiverdes estiverem estando estado',
    'ter':    'tenho tens tem temos tendes têm tive tiveste teve tivemos tivestes tiveram tinha tinhas tínhamos tínheis tinham tivera tiveras tivéramos tivéreis terei terás terá teremos tereis terão teria terias teríamos teríeis teriam tenha tenhas tenhamos tenhais tenham tivesse tivesses tivéssemos tivésseis tivessem tiver tiveres tivermos tiverdes tiverem tendo tido tida tidos tidas',
    'haver':  'hei hás há havemos haveis hão houve houveste houvemos houvestes houveram havia havias havíamos havíeis haviam houvera houveras houvéramos houvéreis haverei haverás haverá haveremos havereis haverão haveria haverias haveríamos haveríeis haveriam haja hajas hajamos hajais hajam houvesse houvesses houvéssemos houvésseis houvessem houver houveres houvermos houverdes houverem havendo havido',
    'ir':     'vou vais vai vamos ides vão fui foste foi fomos fostes foram ia ias íamos íeis iam fora foras fôramos irei irás irá iremos ireis irão iria irias iríamos iríeis iriam vá vás vamos vades vão fosse fosses fôssemos fossem for fores formos forem ide indo ido',
    'vir':    'venho vens vem vimos vindes vêm vim vieste veio viemos viestes vieram vinha vinhas vínhamos vínheis vinham viera vieras viéramos viéreis virei virás virá viremos vireis virão viria virias viríamos viríeis viriam venha venhas venhamos venhais venham viesse viesses viéssemos viésseis viessem vier vieres viermos vierdes vierem vinde vindo',
    'fazer':  'faço fazes faz fazemos fazeis fazem fiz fizeste fez fizemos fizestes fizeram fazia fazias fazíamos fazíeis faziam fizera fizeras fizéramos fizéreis farei farás fará faremos fareis farão faria farias faríamos faríeis fariam faça faças façamos façais façam fizesse fizesses fizéssemos fizésseis fizessem fizer fizeres fizermos fizerdes fizerem faze fazendo feito feita feitos feitas',
    'dizer':  'digo dizes diz dizemos dizeis dizem disse disseste dissemos dissestes disseram dizia dizias dizíamos dizíeis diziam dissera disseras disséramos disséreis direi dirás dirá diremos direis dirão diria dirias diríamos diríeis diriam diga digas digamos digais digam dissesse dissesses disséssemos dissésseis dissessem disser disseres dissermos disserdes disserem dize dizendo dito dita ditos ditas',
    'trazer': 'trago trazes traz trazemos trazeis trazem trouxe trouxeste trouxemos trouxestes trouxeram trazia trazias trazíamos traziam trouxera trouxeras trouxéramos trarei trarás trará traremos trareis trarão traria trarias traríamos traríeis trariam traga tragas tragamos tragais tragam trouxesse trouxesses trouxéssemos trouxessem trouxer trouxeres trouxermos trouxerem trazendo trazido',
    'poder':  'posso podes pode podemos podeis podem pude pudeste pôde pudemos pudestes puderam podia podias podíamos podíeis podiam pudera puderas pudéramos poderei poderás poderá poderemos podereis poderão poderia poderias poderíamos poderíeis poderiam possa possas possamos possais possam pudesse pudesses pudéssemos pudésseis pudessem puder puderes pudermos puderdes puderem podendo podido',
    'querer': 'quero queres quer queremos quereis querem quis quiseste quisemos quisestes quiseram queria querias queríamos queríeis queriam quisera quiseras quiséramos quererei quererás quererá quereremos querereis quererão quereria quererias quereríamos quereriam queira queiras queiramos queirais queiram quisesse quisesses quiséssemos quisésseis quisessem quiser quiseres quisermos quiserdes quiserem querendo querido',
    'saber':  'sei sabes sabe sabemos sabeis sabem soube soubeste soubemos soubestes souberam sabia sabias sabíamos sabíeis sabiam soubera souberas soubéramos saberei saberás saberá saberemos sabereis saberão saberia saberias saberíamos saberíeis saberiam saiba saibas saibamos saibais saibam soubesse soubesses soubéssemos soubésseis soubessem souber souberes soubermos souberdes souberem sabendo sabido',
    'caber':  'caibo cabes cabe cabemos cabem coube coubeste coubemos couberam cabia cabiam caberá caberia caiba caibas caibamos caibam coubesse coubessem couber couberem cabendo cabido',
    'ver':    'vejo vês vê vemos vedes veem vi viste viu vimos vistes viram via vias víamos víeis viam vira viras víramos víreis verei verás verá veremos vereis verão veria verias veríamos veríeis veriam veja vejas vejamos vejais vejam visse visses víssemos vísseis vissem vir vires virmos virdes virem vendo visto vista vistos vistas',
    'dar':    'dou dás dá damos dais dão dei deste deu demos destes deram dava davas dávamos dáveis davam dera deras déramos déreis darei darás dará daremos dareis darão daria darias daríamos daríeis dariam dê dês demos deis deem desse desses déssemos désseis dessem der deres dermos derdes derem dando dado dada dados dadas',
    'pôr':    'ponho pões põe pomos pondes põem pus puseste pôs pusemos pusestes puseram punha punhas púnhamos púnheis punham pusera puseras puséramos porei porás porá poremos poreis porão poria porias poríamos poríeis poriam ponha ponhas ponhamos ponhais ponham pusesse pusesses puséssemos pusésseis pusessem puser puseres pusermos puserdes puserem pondo posto posta postos postas pôr pores pormos pordes porem',
    'ler':    'leio lês lê lemos ledes leem li leste leu lemos lestes leram lia lias líamos líeis liam lera leras lêramos lerei lerás lerá leremos lereis lerão leria lerias leríamos leriam leia leias leiamos leiais leiam lesse lesses lêssemos lessem ler leres lermos lerem lendo lido lida lidos lidas',
    'crer':   'creio crês crê cremos credes creem cri creste creu creram cria criam creia creiam cresse cressem crendo crido',
    'rir':    'rio ris ri rimos rides riem ria riam ria riu riram ria rias risse rissem rindo rido',
    'valer':  'valho vales vale valemos valem valha valhas valhamos valham valeu valeram valia valiam valendo valido',
    'perder': 'perco perdes perde perdemos perdem perca percas percamos percam',
    'pedir':  'peço peça peças peçamos peçais peçam',
    'medir':  'meço meça meças meçamos meçam',
    'ouvir':  'ouço oiço ouça ouças ouçamos ouçam',
    'requerer': 'requeiro requeira requeiras requeiramos requeiram',
    'prover': 'provejo provês provê provemos proveem proveja provejam provi proveu proveram',
    'reaver': 'reouve reouveram reouvesse reouver',
    'aderir': 'adiro adira adiram',
    'dormir': 'durmo durma durmas durmamos durmam',
    'polir':  'pulo pules pule pulem pula pulas pulamos pulam',
    'odiar':  'odeio odeias odeia odeiam odeie odeies odeiem',
    'mobiliar': 'mobílio mobílias mobília mobíliam mobílie mobíliem',
    'construir': 'construo constróis constrói construímos construís constroem',
    'destruir': 'destruo destróis destrói destruímos destroem',
    'ansiar': 'anseio anseias anseia anseiam anseie',
    'mentir': 'minto minta mintas mintamos mintam',
    'frigir': 'frijo freges frege fregem',
    'agredir': 'agrido agrides agride agridem agrida agridas agridam',
    'progredir': 'progrido progrides progride progridem progrida progridam',
    'prevenir': 'previno prevines previne previnem previna previnam',
    'denegrir': 'denigro denigres denigre denigrem',
    'erguer':  'ergo ergues ergue erguem erga ergas ergamos ergam',
    'perfazer': '',
    'jazer': 'jazo jaz',
    'aprazer': 'apraz aprouve',
    'prazer': 'praz',
    'precaver': 'precavemos precaveis precavi precaveu',
}
PREFIXOS_FAMILIA = {
    'fazer':  ['des', 're', 'satis', 'contra', 'per', 'liquefa', 'tumefa', 'rare', 'putre', 'stupe'],
    'dizer':  ['contra', 'pre', 'des', 'bem', 'mal', 'ben', 'mal'],
    'ter':    ['con', 'man', 'ob', 'de', 're', 'entre', 'abs', 'sus', 'a'],
    'vir':    ['con', 'inter', 'pro', 'sobre', 'ad', 'pre', 'sub', 'a'],
    'pôr':    ['com', 'pro', 'su', 'dis', 'ex', 'im', 'o', 're', 'de', 'contra', 'inter', 'justa', 'pres', 'pre', 'sobre', 'sobre', 'trans', 'decom', 'recom', 'antepo', 'ante', 'contra', 'indis', 'entre', 'ap', 'sobrepo'],
    'ver':    ['pre', 're', 'ante', 'entre'],
    'trazer': ['re'],
    'ter_':   [],
    'ler':    ['re', 'tres'],
    'rir':    ['sor'],
    'valer':  ['equi', 'pre', 'contra'],
    'dar':    [],
    'crer':   ['des'],
    'haver':  [],
    'ouvir':  [],
    'pedir':  ['des', 'im', 'ex'],
    'medir':  ['co'],
}


def _irregulares():
    tab = {}
    for inf, txt in IRR.items():
        formas = txt.split()
        base = _regular(inf) if inf not in ('ser', 'estar', 'ter', 'haver', 'ir', 'vir', 'fazer', 'dizer',
                                            'trazer', 'poder', 'querer', 'saber', 'caber', 'ver', 'dar', 'pôr', 'ler', 'crer', 'rir') else {}
        d = {f: set(e) for f, e in base.items()}
        for f in formas:
            et = 'ger' if f.endswith('ndo') else 'part' if inf not in ('ser',) and re.search(r'(ido|ida|idos|idas|ito|ita|itos|itas|eito|eita|eitos|eitas|osto|osta|ostos|ostas|isto|ista|istos|istas|ado|ada|ados|adas)$', f) and f not in ('era', 'ia', 'vista') else 'fin'
            d.setdefault(f, set()).add(et)
        d.setdefault(inf, set()).add('inf')
        r = inf.replace('ô', 'o')
        for x in ('es', 'mos', 'des', 'em'):            # infinitivo pessoal: dizeres, darmos, irem
            d.setdefault(r + x, set()).add('inf')
        tab[inf] = d
    return tab


_IRR = _irregulares()


def _remover_acento_inf(inf):
    return inf.replace('ô', 'o') if inf.endswith('ôr') else inf


def conjugar(inf):
    inf = inf.lower()
    if inf in _IRR:
        return _IRR[inf]
    for base, prefs in PREFIXOS_FAMILIA.items():
        b = base.rstrip('_')
        for p in prefs:
            if inf == p + _remover_acento_inf(b) and b in _IRR:
                out = {}
                for f, e in _IRR[b].items():
                    g = p + f
                    if b == 'pôr':                        # compor: põe → compõe, pôs → compôs (mantém)
                        pass
                    out.setdefault(g, set()).update(e)
                out.setdefault(inf, set()).add('inf')
                if b == 'ter' or b == 'vir':             # mantém, contém, provém, intervém (acento na 3ª sing.)
                    for f in ('tém', 'téns', 'vém', 'véns'):
                        if (b == 'ter' and f.startswith('t')) or (b == 'vir' and f.startswith('v')):
                            out.setdefault(p + f, set()).add('fin')
                return out
    if inf.endswith('or'):                              # verbos derivados de pôr sem prefixo listado
        p = inf[:-2]
        out = {p + f: set(e) for f, e in _IRR['pôr'].items()}
        out.setdefault(inf, set()).add('inf')
        return out
    return _regular(inf)


CLITICOS = {'o', 'a', 'os', 'as', 'lo', 'la', 'los', 'las', 'no', 'na', 'nos', 'nas',
            'me', 'te', 'se', 'lhe', 'lhes', 'vos', 'mo', 'ma', 'to', 'ta', 'lho', 'lha', 'no-lo', 'vo-lo'}
FUT_MESOCLISE = {'ei', 'ás', 'á', 'emos', 'eis', 'ão', 'ia', 'ias', 'íamos', 'íeis', 'iam'}


def partes_encliticas(palavra):
    """amá-lo → ['amar'?, ...] devolve as formas verbais possíveis antes do pronome."""
    if '-' not in palavra:
        return []
    partes = palavra.split('-')
    verbo, resto = partes[0], partes[1:]
    if not resto or resto[0] not in CLITICOS:
        return []
    # mesóclise: dar-lhe-ei, far-se-á
    if len(resto) == 2 and resto[1] in FUT_MESOCLISE:
        return [verbo + resto[1]]
    if len(resto) > 1:
        return []
    cands = {verbo}
    if resto[0] in ('lo', 'la', 'los', 'las'):          # amá-lo ← amar/amas/amaz; fazê-lo ← fazer; parti-lo ← partir
        rest = {'á': 'ar', 'ê': 'er', 'ô': 'or', 'í': 'ir'}
        if verbo and verbo[-1] in rest:
            cands.add(verbo[:-1] + rest[verbo[-1]])
            cands.add(verbo[:-1] + {'á': 'a', 'ê': 'e', 'ô': 'o', 'í': 'i'}[verbo[-1]] + 'r')
        if verbo.endswith('i'):
            cands.add(verbo + 'r')
        if verbo.endswith('ô'):
            cands.add(verbo[:-1] + 'ôr')
        cands.update({verbo + 's', verbo + 'z', verbo + 'r'})
        if verbo.endswith('mo'):                         # fizemo-lo ← fizemos
            cands.add(verbo + 's')
    return list(cands)
