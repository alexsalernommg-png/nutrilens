// Tabella alimenti: valori medi indicativi per 100 g di parte edibile.
// nome | sinonimi (;) | kcal | proteine | carboidrati | grassi | stato | porzione media g | g per pezzo
const FOODS = `
Riso crudo|riso|350|7|79|0.6|crudo|80|
Riso cotto|riso|130|2.7|28|0.3|cotto|200|
Pasta cruda|pasta;spaghetti;penne|353|12|72|1.5|crudo|80|
Pasta cotta|pasta;spaghetti;penne|150|5|30|0.9|cotto|200|
Pasta al ragù|pasta ragu;tagliatelle ragu|165|8|21|5.5|cotto|300|
Pasta al pomodoro|pasta pomodoro;spaghetti pomodoro|135|4.5|25|2.2|cotto|280|
Pasta al pesto|pasta pesto;trofie pesto|215|7|29|8|cotto|260|
Lasagne al forno|lasagne;lasagna|165|8.5|14|8.5|cotto|300|
Lasagne al pesto|lasagne pesto;lasagna pesto|210|8|18|12|cotto|280|
Cannelloni ripieni|cannelloni|160|8|14|8|cotto|280|
Tortellini in brodo|tortellini brodo;cappelletti brodo;cappelletti|95|5|12|2.8|cotto|350|
Tortellini asciutti|tortellini|230|10|33|6.5|cotto|200|
Ravioli di carne|ravioli;agnolotti|200|9.5|26|6.5|cotto|220|
Ravioli al ragù|ravioli ragu;ravioli tocco|195|9.5|22|7.5|cotto|280|
Pansoti con salsa di noci|pansoti;pansotti;pansoti salsa noci;pansotti salsa noci|270|7.5|27|14.5|cotto|230|
Natalini in brodo|natalini;maccheroni brodo|65|3|11|1|cotto|350|
Risotto|risotto|150|3.5|24|4.5|cotto|280|
Polenta|polenta|75|1.7|16|0.4|cotto|200|
Gnocchi|gnocchi|150|3.8|32|0.6|cotto|220|
Gnocchi al pesto|gnocchi pesto|205|5|29|7.5|cotto|260|
Minestrone|minestrone|45|2|7|1.2|cotto|300|
Brodo di carne|brodo|10|1.5|0.3|0.3|cotto|250|
Farro cotto|farro|125|4.5|26|0.8|cotto|180|
Couscous cotto|couscous;cous cous|112|3.8|23|0.2|cotto|180|
Quinoa cotta|quinoa|120|4.4|20|1.9|cotto|180|
Avena in fiocchi|avena;fiocchi avena|375|13|60|7||50|
Pane bianco|pane;rosetta;panino|276|9|56|2||60|70
Pane integrale|pane integrale|240|9|44|3||60|35
Pan bauletto|pan bauletto;pancarre;toast|265|9|46|4.5||60|30
Focaccia|focaccia|310|7|47|10||80|
Focaccia di Recco|focaccia recco;focaccia formaggio|330|11|33|17||150|
Farinata|farinata|215|9|25|9||150|
Pizza margherita|pizza;pizza margherita|255|10|34|8.5||320|
Grissini|grissini|410|11|70|9||20|6
Crackers|crackers;cracker|425|10|70|12||25|
Fette biscottate|fette biscottate|400|11|76|6||30|8
Torta pasqualina|torta pasqualina;torta verdure;torta bietole|205|8|18|11||150|
Vol-au-vent ripieni|vol vent;voulevant|330|8|25|22||60|30
Tartina|tartina;tartine;canape|270|9|22|16||45|15
Insalata russa|insalata russa|215|2.5|9|19||100|
Vitello tonnato|vitello tonnato|210|20|1.5|14|cotto|140|
Pollo crudo|pollo;petto pollo|110|23|0|1.5|crudo|150|
Pollo cotto|pollo;petto pollo|165|31|0|3.6|cotto|130|
Pollo arrosto con pelle|pollo arrosto|225|27|0|13|cotto|180|
Cappone|cappone|220|28|0|12|cotto|150|
Tacchino|tacchino|150|29|0|3.5|cotto|130|
Tacchinella ripiena|tacchinella;tacchino ripieno|215|22|5|12|cotto|170|
Faraona|faraona|175|27|0|7|cotto|160|
Manzo cotto|manzo;bistecca;tagliata;roast beef|200|28|0|9.5|cotto|140|
Bollito misto|bollito|215|27|0|12|cotto|150|
Arrosto di vitello|arrosto;vitello|185|27|1|8|cotto|130|
Arrosto di maiale|arrosto maiale;maiale;arista|230|27|0.5|13|cotto|130|
Agnello al forno|agnello|260|25|0|18|cotto|150|
Capretto al forno|capretto|180|26|0|8|cotto|150|
Cima alla genovese|cima genovese;cima|215|17|5|14|cotto|120|
Polpette|polpette;polpetta|220|16|9|13|cotto|140|30
Polpettone|polpettone|200|15|9|11.5|cotto|150|
Hamburger|hamburger;hamburger manzo|240|25|0.5|15|cotto|120|
Salsiccia|salsiccia;salsicce|305|17|1|26|cotto|100|80
Cotechino|cotechino|310|17|0.5|27|cotto|90|30
Zampone|zampone|315|18|0.5|27|cotto|90|
Prosciutto crudo|prosciutto crudo;prosciutto|235|26|0.3|14.5||50|15
Prosciutto cotto|prosciutto cotto|140|20|1|6||50|20
Bresaola|bresaola|155|32|0.4|2||50|8
Salame|salame|400|26|1|33||40|6
Mortadella|mortadella|300|15|1|26||50|
Speck|speck|300|28|0.5|21||40|
Lardo|lardo|850|3|0|93||20|
Salmone crudo|salmone|200|20|0|13|crudo|150|
Salmone cotto|salmone|206|22|0|12|cotto|130|
Salmone affumicato|salmone affumicato|165|23|0.5|8||60|20
Tonno in scatola|tonno;tonno naturale|116|26|0|1||80|
Baccalà|baccala;stoccafisso;merluzzo|105|23|0|1|cotto|150|
Baccalà fritto|baccala fritto;frittelle baccala|240|17|14|13|cotto|130|
Branzino o orata|branzino;orata;pesce|125|22|0|4|cotto|150|
Capitone|capitone;anguilla|270|20|0|21|cotto|130|
Polpo|polpo|105|18|2.5|2|cotto|130|
Insalata di mare|insalata mare|110|13|3|5|cotto|130|
Gamberi|gamberi;gambero;gamberetti|95|20|1|1|cotto|100|12
Capesante|capesante;capasanta|110|19|4|1.5|cotto|70|25
Cozze|cozze|120|17|5|3.5|cotto|100|
Acciughe|acciughe;acciuga;alici|140|22|1|5||50|
Fritto misto di pesce|fritto misto;frittura;calamari fritti|215|15|14|11|cotto|180|
Uova|uova;uovo;uova sode|143|12.6|0.7|9.5||110|55
Frittata|frittata;omelette|175|12|2|13|cotto|140|
Tofu|tofu|126|13|2|7||120|
Seitan|seitan|120|21|4|2||100|
Tempeh|tempeh|190|20|8|11||100|
Ceci|ceci|140|8|20|2.5|cotto|150|
Lenticchie|lenticchie|116|9|17|0.4|cotto|150|
Fagioli|fagioli;borlotti;cannellini|110|7.5|17|0.5|cotto|150|
Piselli|piselli|80|5.5|11|0.5|cotto|130|
Hummus|hummus|240|7.5|12|17||50|
Parmigiano Reggiano|parmigiano;grana;grana padano|395|33|0|29||20|
Mozzarella|mozzarella|253|19|0.7|19||125|125
Burrata|burrata|270|15|1.5|23||120|
Stracchino|stracchino;crescenza|290|16|1|25||80|
Gorgonzola|gorgonzola|330|19|1|28||40|
Pecorino|pecorino|390|28|0.5|31||40|
Formaggio stagionato|formaggio;formaggi;formaggio stagionato|380|25|1|31||50|
Ricotta|ricotta|150|9|3.5|11||100|
Fiocchi di latte|fiocchi latte|95|12|3|4||150|
Yogurt greco 0%|yogurt greco 0|57|10|3.8|0.2||150|
Yogurt greco 2%|yogurt greco 2;yogurt greco|73|9|4|2||150|
Yogurt bianco|yogurt|63|3.8|4.5|3.4||125|
Latte parzialmente scremato|latte;latte parzialmente scremato|47|3.4|5|1.6||200|
Bevanda di soia|latte soia;bevanda soia|35|3.2|1|2||200|
Patate lesse|patate;patata|80|2|17|0.1|cotto|200|
Patate al forno|patate forno;patate arrosto|150|2.7|23|5|cotto|180|
Patate fritte|patate fritte;patatine fritte|290|3.5|37|14|cotto|130|
Purè di patate|pure;pure patate|105|2|15|4|cotto|180|
Patatine in sacchetto|patatine|535|6.5|51|34||30|
Insalata verde|insalata;lattuga;insalata mista;rucola|17|1.3|2|0.2||80|
Pomodori|pomodori;pomodoro;pomodorini|18|0.9|3|0.2||150|
Zucchine|zucchine;zucchina|17|1.2|2|0.3||180|
Zucca|zucca|26|1|6|0.1||180|
Melanzane|melanzane;melanzana|25|1|4|0.2||180|
Parmigiana di melanzane|parmigiana;parmigiana melanzane|170|7|7|13|cotto|250|
Peperoni|peperoni;peperone|30|1|5|0.3||150|
Broccoli|broccoli;broccolo|34|2.8|4|0.4||180|
Cavolfiore|cavolfiore|25|2|3|0.3||180|
Cavoletti di Bruxelles|cavoletti;cavolini|43|3.4|5|0.3||150|
Carote|carote;carota|41|0.9|8|0.2||120|
Finocchi|finocchi;finocchio|20|1.2|2|0.1||180|
Spinaci|spinaci;bietole|25|2.9|1.5|0.4||180|
Carciofi|carciofi;carciofo|45|3|5|0.3||150|
Fagiolini|fagiolini|30|2|4|0.2||150|
Funghi|funghi;fungo;porcini|25|3|2|0.4||120|
Radicchio|radicchio|20|1.4|2|0.2||100|
Verdure grigliate|verdure;verdure grigliate;verdura|45|1.6|5|2|cotto|180|
Olive|olive;oliva|185|1.3|2|18||30|4
Sottaceti|sottaceti;giardiniera;cipolline|25|1|4|0.3||40|
Avocado|avocado|160|2|2|15||80|
Banana|banana;banane|89|1.1|21|0.3||120|120
Mela|mela;mele|52|0.3|12|0.2||180|180
Pera|pera;pere|55|0.4|12|0.1||170|170
Arancia|arancia;arance|45|0.9|9|0.1||180|180
Mandarino|mandarini;mandarino;clementine|52|0.8|12|0.3||130|65
Ananas|ananas|50|0.5|12|0.1||150|
Uva|uva|68|0.6|16|0.2||150|
Kiwi|kiwi|58|1.1|12|0.6||80|80
Melograno|melograno|75|1.6|15|1.1||100|
Frutta fresca|frutta;macedonia|52|0.7|12|0.2||150|
Datteri|datteri;dattero|280|2|67|0.3||24|8
Fichi secchi|fichi secchi|255|3.3|58|1||40|10
Noci|noci;noce|660|15|6|64||25|5
Mandorle|mandorle|600|21|9|51||25|
Nocciole|nocciole|640|15|7|61||25|
Pistacchi|pistacchi|570|20|17|45||25|
Frutta secca mista|frutta secca;mixed nuts|610|18|12|53||30|
Crema di arachidi|crema arachidi;burro arachidi|600|26|14|49||20|
Panettone|panettone|365|6.5|52|14.5||100|
Panettone farcito|panettone farcito;panettone cioccolato|410|6.5|52|20||100|
Pandoro|pandoro|410|7.5|49|20||90|
Pandolce genovese|pandolce|390|5.5|62|13||80|
Torrone|torrone|480|11|60|22||30|
Struffoli|struffoli|420|6|60|17||60|
Panforte|panforte|420|6.5|70|13||40|
Tronchetto di Natale|tronchetto|370|5|42|20||100|
Ricciarelli|ricciarelli;ricciarello|450|9|58|20||30|15
Crema al mascarpone|crema mascarpone;mascarpone|370|5|18|31||60|
Tiramisù|tiramisu|290|5.5|29|17||120|
Crostata|crostata|390|5|60|14.5||90|
Torta al cioccolato|torta cioccolato|390|6|48|20||100|
Torta|torta;dolce|360|5.5|48|16||100|
Panna cotta|panna cotta|240|3|20|17||120|
Gelato|gelato|210|4|25|10.5||100|
Profiterole|profiterole;profiteroles|320|6|28|21||100|25
Biscotti|biscotti;biscotto|460|7|70|17||30|10
Cioccolato fondente|cioccolato fondente;cioccolato|560|8|40|40||20|5
Cioccolatino|cioccolatino;cioccolatini|550|7|50|36||24|12
Zucchero|zucchero|392|0|100|0||5|
Miele|miele|305|0.5|80|0||10|
Olio extravergine|olio;olio oliva;olio evo;olio extravergine;olio extravergine oliva;olio extra vergine oliva|884|0|0|100||10|
Burro|burro|750|0.8|1|83||10|
Maionese|maionese|680|1|2|74||15|
Pesto|pesto|510|5.5|5|52||30|
Salsa di noci|salsa noci|450|8|9|43||40|
Ragù|ragu;tocco|140|9.5|4|9.5|cotto|80|
Salsa di pomodoro|salsa pomodoro;sugo;sugo pomodoro|60|1.4|6|3.2|cotto|80|
Vino rosso|vino;vino rosso|75|0.1|0.5|0||125|125
Vino bianco|vino bianco|72|0.1|0.8|0||125|125
Spumante brut|spumante;prosecco;champagne|75|0.2|1.5|0||120|120
Vino dolce|vino dolce;moscato;passito;sciacchetra|130|0.2|13|0||70|70
Birra|birra|38|0.4|3.2|0||330|330
Spritz|spritz|85|0|9|0||200|200
Amaro o liquore|amaro;liquore;limoncello|250|0|25|0||40|40
Grappa|grappa;whisky;rum|235|0|0|0||40|40
Bibita zuccherata|bibita;cola;aranciata|42|0|10.5|0||330|330
Succo di frutta|succo|48|0.4|11.5|0.1||200|200
Caffè|caffe|2|0.1|0|0||30|30
Cappuccino|cappuccino|38|2.6|3.8|1.4||150|150
Pasta integrale cruda|pasta integrale|345|13|66|2.5|crudo|80|
Riso integrale crudo|riso integrale|355|7.5|74|2.5|crudo|80|
Riso basmati crudo|riso basmati;basmati|350|8|78|0.7|crudo|80|
Farro crudo|farro|335|14.5|62|2.5|crudo|80|
Orzo crudo|orzo;orzo perlato|330|10|68|1.4|crudo|80|
Couscous crudo|couscous;cous cous|360|12.5|72|1|crudo|80|
Quinoa cruda|quinoa|368|14|57|6|crudo|80|
Grano saraceno crudo|grano saraceno|340|13|66|3.3|crudo|80|
Farina di mais|farina mais;polenta|355|8.5|74|2.7|crudo|80|
Patate dolci|patate dolci;patata dolce;batata|86|1.6|18|0.1||200|
Gallette di riso|gallette;galletta;gallette riso|385|8|81|3||30|9
Gallette di mais|gallette mais|380|8|80|2.5||30|7
Pane di segale|pane segale|230|8|44|2||60|40
Piadina|piadina|320|8.5|48|10||100|100
Tortilla di grano|tortilla;wrap|310|8|50|8||60|60
Cereali da colazione|cereali;cornflakes;corn flakes|375|8|80|2||40|
Muesli|muesli;granola|380|10|64|8||50|
Marmellata|marmellata;confettura;composta frutta|230|0.5|56|0.1||20|
Tacchino crudo|tacchino;fesa tacchino;petto tacchino|110|24|0|1.2|crudo|150|
Manzo magro crudo|manzo;carne rossa;bovino;fettina manzo|125|21|0|4.5|crudo|130|
Vitello magro crudo|vitello;fettina vitello|108|21|0|2.7|crudo|130|
Maiale magro crudo|maiale;lonza;arista;filetto maiale|140|21|0|6|crudo|130|
Coniglio crudo|coniglio|118|21|0|4|crudo|150|
Hamburger magro crudo|hamburger;macinato;macinato magro;svizzera|150|20|0|8|crudo|120|
Carne bianca cruda|carne bianca|110|23|0|1.5|crudo|150|
Merluzzo crudo|merluzzo;nasello;platessa;sogliola;pesce bianco|78|17.5|0|0.6|crudo|200|
Pesce magro crudo|branzino;orata;pesce;pesce magro|95|19|0.5|2|crudo|200|
Pesce azzurro crudo|pesce azzurro;alici fresche;sarde;sardine|130|20|1|5|crudo|150|
Sgombro crudo|sgombro|180|18.5|0|11.5|crudo|130|
Tonno fresco crudo|tonno fresco;trancio tonno|140|24|0|4.5|crudo|150|
Pesce spada crudo|pesce spada;spada|125|19|0|5.5|crudo|150|
Gamberi crudi|gamberi;gambero;crostacei|80|17.5|1|0.7|crudo|200|
Calamari e seppie crudi|calamari;calamaro;seppie;seppia;totani|72|14|1|1.3|crudo|200|
Tonno sott'olio sgocciolato|tonno olio;tonno sott olio|190|25|0|10||80|
Affettato di tacchino|affettato tacchino;affettato pollo;arrosto tacchino|107|22|1.5|1.3||60|15
Albume|albume;albumi|46|10.7|0.4|0||150|33
Proteine in polvere|proteine polvere;whey;proteine siero;proteine whey|385|78|7|6||30|
Barretta proteica|barretta proteica;barretta|360|33|35|11||50|50
Skyr|skyr|62|11|4|0.2||150|
Yogurt greco intero|yogurt greco intero;yogurt greco 5|97|9|4|5||150|
Kefir|kefir|55|3.4|4.2|2.8||200|
Latte intero|latte intero|64|3.3|4.9|3.6||200|
Latte scremato|latte scremato|35|3.5|5|0.2||200|
Bevanda di mandorla|latte mandorla;bevanda mandorla|20|0.6|1|1.3||200|
Bevanda di avena|latte avena;bevanda avena|45|0.8|7.5|1.2||200|
Mozzarella light|mozzarella light;mozzarella proteica|165|20|1.5|9||125|125
Feta|feta|265|15|1.5|22||80|
Primo sale|primo sale;tomino|270|18|2|21||80|
Formaggio spalmabile light|spalmabile light;philadelphia;formaggio spalmabile|155|8|5|11||50|
Formaggio fresco|formaggio fresco|265|17|2|21||100|
Edamame|edamame;soia|125|12|7|5.5||120|
Legumi cotti|legumi;legumi lessati;legumi scatola|115|8|17|1||150|
Legumi secchi|legumi secchi;ceci secchi;lenticchie secche;fagioli secchi|330|22|48|3|crudo|50|
Burger vegetale|burger vegetale;burger soia;burger legumi|185|15|12|8||100|100
Anacardi|anacardi|585|18|28|45||25|
Arachidi|arachidi;noccioline|600|27|12|49||25|
Semi oleosi|semi;semi zucca;semi girasole;semi lino;semi chia|560|22|12|47||10|
Crema di frutta secca|crema mandorle;crema nocciole;crema anacardi;crema 100 frutta secca|620|21|14|53||20|
Patè di olive|pate olive|290|1.5|3|30||20|
Fragole|fragole;fragola|33|0.7|6|0.3||150|
Frutti di bosco|frutti bosco;mirtilli;lamponi;more|48|1|9|0.4||125|
Pesca|pesca;pesche;nettarina|42|0.9|9|0.2||150|150
Albicocche|albicocche;albicocca|46|0.9|10|0.2||150|45
Prugne|prugne;prugna;susine|46|0.7|10|0.2||150|40
Melone|melone|34|0.8|8|0.2||200|
Anguria|anguria|30|0.6|7|0.1||250|
Cetrioli|cetrioli;cetriolo|14|0.7|2|0.2||150|
Asparagi|asparagi|25|2.8|3|0.2||180|
Cavolo|cavolo;verza;cavolo nero;cime rapa|28|2.4|3.5|0.3||180|
Cicoria e catalogna|cicoria;catalogna;indivia;scarola|20|1.6|2|0.3||150|
Mais in scatola|mais|85|2.8|16|1.2||60|
Pasta alla carbonara|pasta carbonara;carbonara|220|9|25|9.5|cotto|300|
Pasta all'amatriciana|pasta amatriciana;amatriciana;pasta matriciana|180|6.5|25|6|cotto|300|
Pasta cacio e pepe|pasta cacio pepe;cacio pepe|225|8.5|28|9|cotto|280|
Pasta aglio e olio|pasta aglio olio;pasta aglio|210|5|29|8.5|cotto|250|
Pasta all'arrabbiata|pasta arrabbiata|140|4.6|25|2.7|cotto|280|
Pasta al tonno|pasta tonno|165|9|23|4|cotto|280|
Pasta ai frutti di mare|pasta vongole;pasta cozze;pasta gamberi;pasta frutti mare;pasta scoglio|150|7.5|23|3|cotto|300|
Pasta panna e prosciutto|pasta panna;pasta boscaiola|220|7|24|10.5|cotto|280|
Pasta al salmone|pasta salmone|195|8|23|8|cotto|280|
Pasta alla norma|pasta norma;pasta melanzane|160|5|22|5.5|cotto|300|
Pasta ai formaggi|pasta formaggi;pasta gorgonzola|235|9.5|25|10.5|cotto|280|
Pasta alle verdure|pasta verdure;pasta zucchine;pasta broccoli;pasta cime rapa;pasta funghi;pasta zucca|140|4.8|23|3|cotto|280|
Pasta in bianco|pasta bianco;pasta burro;pasta olio;pasta parmigiano|185|5.8|29|5|cotto|220|
Pasta al forno|pasta forno|190|9|20|8.5|cotto|300|
Insalata di pasta|insalata pasta;pasta fredda|175|6|23|6.5|cotto|280|
Pasta e fagioli|pasta fagioli|110|5|17|2.5|cotto|350|
Pasta e ceci|pasta ceci|120|5|18|3|cotto|350|
Pasta e lenticchie|pasta lenticchie|115|5.5|18|2|cotto|350|
Gnocchi al pomodoro|gnocchi pomodoro;gnocchi sorrentina|135|3.6|26|2|cotto|260|
Gnocchi al ragù|gnocchi ragu|155|6|24|4|cotto|260|
Gnocchi ai formaggi|gnocchi formaggi;gnocchi gorgonzola|210|6.5|25|9.5|cotto|250|
Risotto ai funghi|risotto funghi|145|3.5|23|4.3|cotto|300|
Risotto alla milanese|risotto milanese;risotto zafferano|160|4|24|5.5|cotto|300|
Risotto ai frutti di mare|risotto frutti mare;risotto pescatora;risotto gamberi|135|6.5|21|2.8|cotto|300|
Insalata di riso|insalata riso;riso freddo|165|5|23|6|cotto|250|
Riso alla cantonese|riso cantonese|170|6|24|5.5|cotto|250|
Sushi|sushi;nigiri;uramaki;hosomaki;maki|155|6|27|2.5||240|
Cotoletta impanata|cotoletta;cotoletta pollo;cotoletta tacchino;pollo impanato;milanese|260|19|13|14.5|cotto|150|
Scaloppine|scaloppine;scaloppina|165|22|4|7|cotto|130|
Spezzatino|spezzatino;stufato;brasato|140|15|4|7|cotto|220|
Roast beef|roast beef;roastbeef|150|26|0|5|cotto|120|
Polpette al sugo|polpette pomodoro;polpette sugo|170|12|8|10|cotto|200|
Pollo al curry|pollo curry|150|15|5|7.5|cotto|250|
Caprese|caprese;pomodoro mozzarella|175|10|2.5|13.5||250|
Caesar salad|caesar salad;insalata caesar;insalata pollo|165|10|6|11||300|
Caponata|caponata|110|1.5|9|7.5|cotto|180|
Peperonata|peperonata|75|1.2|6|5|cotto|180|
Panino imbottito|panino;tramezzino|265|13|33|9||180|
Toast farcito|toast|290|14|28|13||130|
Kebab|kebab|215|13|20|9||350|
Zuppa o vellutata di verdure|zuppa;vellutata;passato verdure|50|1.8|8|1.3|cotto|300|
Zuppa di legumi|zuppa legumi;zuppa lenticchie;zuppa fagioli;zuppa ceci|85|5|12|1.8|cotto|300|
Pancake|pancake;pancakes|225|6.5|32|8||120|
Cornetto|cornetto;brioche;croissant|400|7|46|21||60|60
Riso basmati cotto|riso basmati;riso bianco|130|2.8|28|0.3|cotto|200|
Riso integrale cotto|riso integrale;riso venere|125|2.8|26|1|cotto|200|
Pasta integrale cotta|pasta integrale|145|5.5|27|1.1|cotto|200|
Orzo cotto|orzo|125|3.5|26|0.6|cotto|180|
Grano saraceno cotto|grano saraceno|105|3.8|20|1|cotto|180|
Merluzzo cotto|merluzzo;nasello;platessa|105|23|0|0.9|cotto|160|
Pesce spada cotto|pesce spada|165|24|0|7.5|cotto|140|
Calamari o seppie cotti|calamari;seppie;seppia|100|18|1.5|2|cotto|150|
Sgombro cotto|sgombro|235|23|0|16|cotto|120|
Coniglio cotto|coniglio|175|28|0|7|cotto|140|
Peperoni ripieni|peperoni ripieni|130|7|8|7.5|cotto|200|
Zucchine ripiene|zucchine ripiene|110|7|5|7|cotto|200|
Melanzane ripiene|melanzane ripiene|120|6|7|7.5|cotto|220|
Pomodori ripieni|pomodori ripieni|115|3|17|4|cotto|200|
`.trim().split('\n').map((l, i) => {
  const a = l.split('|');
  return { id: 't' + i, name: a[0], al: a[1].split(';'), k: +a[2], p: +a[3], c: +a[4], f: +a[5], state: a[6], por: +a[7], pz: +a[8] || 0 };
});
if (typeof module !== 'undefined') module.exports = { FOODS };
