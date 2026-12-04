# The story pass, run by build.py on the finished page: the game's first version was set in the autumn of 1812, as the French retreated.
# This turns it into the spring of 1813, with the enemy coming on. New text belongs in the parts; only the old text is changed here.
import re
def say(start, end, new):
    """replace the one passage that begins with `start` and runs to the first `end` after it"""
    global s
    assert s.count(start) == 1, (s.count(start), start)
    i = s.index(start); j = s.index(end, i) + len(end); s = s[:i] + new + s[j:]
def word(pat, new, least=1):
    global s
    s, n = re.subn(pat, new, s); assert n >= least, (n, pat)

# ---- the calendar: day 0 is Saturday, 5 April 1813, Old Style
word(r"addDays\(9, 26, ", "addDays(3, 5, ", 2)
word(r"addDays\(10, 7, n\)", "addDays(3, 17, n)")
say("/* the calendar: day 0 is", "*/", "/* the calendar: day 0 is Saturday, 5 April 1813 (O.S.) */")
word(r"\$\{MONTHS\[m\]\} 1812 \(", "${MONTHS[m]} 1813 (")
word(r"\$\{dateStr\(G\.day\)\} 1812 ", "${dateStr(G.day)} 1813 ")
word(r"severskoye-estate-v3", "severskoye-1813-v1")
say("Object.assign(G, freshState()); eventQueue.length = 0;", "b.textContent = 'Begin Anew';", "try { localStorage.removeItem(SAVE_KEY); } catch (err) {} location.reload();")

# ---- the title and the opening
word(r"<title>Severskoye, 1812: A Russian Manor House</title>", "<title>Severskoye, 1813: The Enemy Is Coming</title>")
word(r"Kaluga Governorate · Autumn 1812", "Kaluga Governorate · Spring 1813")
word(r"A Russian country estate in the year of Napoleon's invasion", "The Emperor did not go home. He is coming this way.")
say("It is the evening of the twenty-sixth of October", "across the high road.", "It is the fifth of April, 1813, by the Russian calendar. Napoleon left the ashes of Moscow in the autumn, but he did not leave Russia: he wintered at Smolensk, called up a new army from France, Italy and Poland, and with the thaw he is marching on Kaluga and the rich south. His vanguard is already dug in at Dobroye, a verst from your gates; his lancers are at Kremenki; and every deserter in three provinces has gone to the Wolf’s Nest. You are Count Nikolai Ilyich Seversky, master of this house, of the thirty-two peasant households of Severskoye beyond the park, and of the hamlet of Kamenka across the high road. Severskoye stands on the road he needs.")
say("Your part is to see that your will is done.", "where it permits.", "Your part is to see that your will is done, and to be ready. Beneath the house an iron door leads to the War Vaults, and from there a tunnel runs under the park to the fortified headquarters and the war room, where the defence of the whole country is planned. The main army is expected by midsummer. A day passes in about a minute and a quarter, unless you hurry it, and your progress is kept in this browser where it permits.")

say("<b>M</b><span>", "</span>", "<b>M</b><span>Plan of the estate: drag, zoom, go to a place or mark it</span>\n      <b>, · . · /</b><span>Slow time, hurry it, or hurry on to the next event</span>")

# ---- the house
say("and he has forbidden that the clock be wound until", "frontier.", "and he has forbidden that the clock be wound until the last of the enemy has recrossed the frontier. That was to have been by Christmas.")
say("and turned the whole Grande Armée back", "before the week is out.", "and turned the whole Grande Armée back upon Smolensk. Everyone supposed that was the end of it. Pavel means to stay: the war, he says, is coming here, and will save him the ride.")
say("This hand was abandoned last night", "where they fell.", "This hand was abandoned last night when a rider brought news that the enemy’s vanguard had crossed the Ugra; the stakes, in copper, lie where they fell.")
say("“My dear friend: Tarutino has done its work", "begrudge them the soup.", "“My dear friend: you ask whether it is true. It is true. The Corsican has not gone home to France; France has come to him at Smolensk, a hundred and fifty thousand conscripts of it, and the roads are drying. He has laid waste every other way south, and so he must come by ours. Our peasants have taken up scythes and fowling pieces of their own accord. Three French scouts were brought in from the Ugra woods on Sunday, quite at their ease; they told Marfa Ivanovna, over her soup, that they would be dining here by midsummer, and that she might stay on.")
say("All summer the blue advanced: Vilna", "strike at his flank.", "Last year the blue advanced by Vilna, Vitebsk and Smolensk to the terrible day at Borodino and the occupation of Moscow; in October it was thrown back from Maloyaroslavets, and all winter it sat at Smolensk and grew. Now there are three new lines of blue pins, by Yelnya, by Yukhnov and by Medyn. They are all pointed at this house.")
say("In the third week of October the French came", "as it had come.", "In October the French came within a day’s march of these gates; the Count had the silver buried beneath the ice-house and the horses driven into the forest. Then came the news from Maloyaroslavets, and everyone breathed again. The silver is still buried. The Count had a feeling about it.")
say("Frozen a full month before its time.", "dared to raise.", "Dug by the Count’s grandfather and fed by a spring under the bank. In winter the young people of the neighbourhood skate here by torchlight, with a run built down the bank from the terrace and a brazier for chestnuts. In summer there is a boat. Whether there will be any boating this year is a question no one in the house has yet dared to raise.")
say("The first snow fell a week ago", "no longer carry it.", "It should have been put away at the thaw and the carriage brought round in its place. The coachman has left it out: last year, he says, he put it away in good time, and look what happened. A bearskin lies folded upon the seat. Travellers on the Smolensk road report it black with marching columns from one horizon to the other.")
say("A household of forty servants and family eats its way through a great deal in a winter.", "Here are", "A household of forty servants and family eats its way through a great deal in a year, and a garrison through a great deal more. Here are")

# ---- the countryside, the militia and the village
word(r"sleeping under the snow", "green and a hand high")
word(r"manured by the sledge-load all winter", "manured by the cartload", 2)
say("His battalion has been left here in winter quarters", "westward.", "His battalion has been left here to hold the Kaluga road, with the promise that the army will come up in support. He has written to ask when, four times.")
word(r"in winter quarters behind a palisade", "under canvas and logs behind a palisade")
word(r"In winter quarters the enemies are fever, frostbite and the vodka-seller", "In quarters the enemies are fever, bad water and the vodka-seller")
word(r"roofed with turf under the snow", "roofed with turf")
word(r"A bank of snow-covered earth", "A bank of earth")
word(r"now deep in early snow", "where the nightingales begin in the last week of April")
word(r"across the frozen pond", "across the pond")
say("running down to the frozen pond", "for water.", "running down to the pond, where the women beat their linen and the children catch newts.")
word(r"laid out below in the snow", "laid out below")
word(r"All winter the harvest is beaten", "From autumn until the new corn comes in, the harvest is beaten")
word(r"Winter is threshing time\.", "There is last year’s corn still to thresh.")
word(r"the household(’|\\u2019)s winter, in jars and barrels", "a siege’s worth, in jars and barrels")
word(r"Rolling snowfields falling to the frozen Ugra", "Rolling meadows falling to the Ugra")
word(r"Across the frozen Ugra", "Across the Ugra")
word(r"when the ice is hard", "when the water is low")
word(r"far below the snow", "far below the fields"); word(r"arshins below the snow", "arshins below the park")
word(r"In 1812 it has become", "Since the war it has become")
word(r"every morning since October", "every morning since the thaw")
word(r"French stragglers and every thief", "Frenchmen who have had enough of the Emperor, and every thief")
word(r"deserters and French stragglers has burned", "and deserters has burned")
word(r"It will be talked of in Kaluga all winter", "It will be talked of in Kaluga all year")
say("And they say Kutuzov is to be made a Prince", "campaign.", "And they say Kutuzov is to have the army again, which he will enjoy a good deal less than his dinner.")
word(r"that Kutuzov is too old and too fat and has won the war anyway", "that Kutuzov is too old and too fat and will win the war anyway")
say("This year the bestsellers are caricatures", "whipping.", "This year the bestsellers are caricatures of the French: Napoleon stuck in the mud to his hat, Russian peasants routing grenadiers with pitchforks, a Cossack giving the Emperor of the French a whipping.")
word(r"a French marshal in retreat", "a French marshal at the charge"); word(r"staggering backwards through the snow", "falling over his own sword")
word(r"In a Russian winter it outsells", "Even in spring it outsells")
word(r"A hard frost tonight, barin\. Good for the roads\.", "The roads are drying, barin. More’s the pity.")
word(r"They say the French are eating their horses\.", "They say the French have new boots, barin. All of them.")
word(r"Cold today, your Excellency\.", "A dry wind today, your Excellency.")
word(r"My grandmother says it will be a long winter\.", "My grandmother says it will be a long summer.")
word(r"The French left their guns at the Berezina, Akim says\.", "The French have six guns to every one of ours, Akim says.")
word(r"a hard winter\. Whatever", "winter. Whatever")
word(r"A hard winter for", "A hard year for"); word(r"a respectable winter", "a respectable year"); word(r"speak of this winter", "speak of this summer"); word(r"remember this winter", "remember this summer")
word(r"punishments of this winter", "punishments of this year"); word(r"ordered all winter", "ordered all year"); word(r"this winter’s punishments", "this year’s punishments")
word(r"the master’s order this winter", "the master’s order this year"); word(r"lived the winter under", "lived the summer under"); word(r"this winter the master drew", "this year the master drew")
word(r"since October\)", "since April)"); word(r"drags on into the spring", "drags on into the autumn"); word(r"passes into the spring in the hands", "passes into the autumn in the hands")
word(r"rye for the winter \(10", "rye against the lean months (10"); word(r"by the barn for the spring\.", "by the barn for the ploughing.")
word(r"their cottages stand'\} empty in the snow", "their cottages stand'} empty")
word(r"and the snow has drifted against it", "and nettles have grown up against it")

# ---- the enemy
word(r"Starving men fight hard\.", "They are the Emperor’s vanguard, and they mean to clear the road for him.")
word(r"Cut off from the Grande Armée since Maloyaroslavets, some", "Sent ahead of the Grande Armée to hold the road open, some")
word(r"They are hungry, and they are good soldiers\.", "They are well fed and well led, and the rest of the army is behind them.")
word(r"bounding across the snow", "bounding across the grass")
word(r"He has not eaten since Tuesday, and he knows", "The Emperor, he says, will be charmed. He knows")

# ---- the dated events
say("The army pursuing the French has outrun", "grain.", "Every regiment in the province is marching to cover Kaluga, and every estate is asked to furnish grain.")
word(r"raised in the summer, must be brought up to strength before it marches west", "raised last summer, must be brought up to strength before the enemy moves")
say("in four more French stragglers, found sheltering", "to be taken.", "in four French scouts, found asleep in the Sidorovs’ hay barn: a Württemberger, two Frenchmen and a Pole, with good boots, a good map and a drawing of your redoubts.")
say("ev('News from the Smolensk Road'", "than a procession.'", "ev('News from the Smolensk Road', 'A neighbour’s courier brings word that the Emperor has left Smolensk. He was seen on the road in his grey coat, on a white horse, with the Guard behind him, and it took the army two days to go by. There are three columns. All of them are coming south.'")
word(r"The news from Krasnoi is read", "The news from Smolensk is read")
word(r"Fuel is dear this winter", "Fuel is dear this year")
say("ev('The Berezina'", "burned.'", "ev('The Bridges at Yukhnov', 'Cossacks of the rearguard burned the bridges at Yukhnov under the noses of the French advance guard, and lost a hundred men doing it. The Emperor’s engineers had new ones across in three days. It is three days, the courier says, that nobody had yesterday.'")
word(r"The news from the Berezina is read", "The news from Yukhnov is read")
say("Wounded and taken prisoner at Borodino, he was carried", "near Vyazma.", "Wounded and taken prisoner at Borodino, he was kept all winter in a cellar at Smolensk, and walked out of it in a dead Bavarian’s coat on the day the army marched.")
say("ev('The Last of the Enemy', `Word comes", "left Russian soil.", "ev('The Last of the Enemy', `Word comes from the west that the Emperor has recrossed the Niemen in a closed carriage, with a handful of his Guard and without his baggage. Of the great host that marched on Kaluga, only a small fraction has gone out again. The war has left Russian soil, and it was turned back here.")
word(r"The campaign ends with the last of the enemy leaving Russia, on the 2nd of December: \$\{Math\.max\(0, 37 - G\.day\)\} days hence\.", "The Emperor’s army is expected before the house by the height of summer.")
word(r"on the evening the news came from Kovno", "on the evening the enemy broke")

# ---- snow and sledges, wherever they are left in a sentence
word(r"\bsledge-load", "cartload"); word(r"\bsledge-driver", "carter"); word(r"light gun on a sledge", "light gun on its own wheels"); word(r"The Sledge Gun", "The Stolen Gun")
word(r"\bsledge track", "cart track", 2); word(r"\bsledges\b(?! *[(=])", "carts", 8); word(r"\bsledge\b(?! *[(=])", "cart", 5)
word(r"bells ringing across the snow", "bells ringing"); word(r"the sleigh (round|to be)", r"the carriage \1", 2)
word(r"A fire in the snow", "A fire"); word(r"eyes on the snow", "eyes on the ground", 2); word(r"looks at the snow", "looks at the ground"); word(r"spits in the snow", "spits in the dust")
word(r"get up out of the snow", "get up off the grass"); word(r"bareheaded in the snow", "bareheaded in the open", 2); word(r"stuck in the snow", "stuck in the ground"); word(r"out into the snow", "out into the road"); word(r"through the snow", "through the mud")
word(r"trampled snow", "trampled grass"); word(r"stand in the snow (beside|under)", r"stand \1", 0); word(r"splinters and snow", "splinters and earth"); word(r"on the snow west", "on the meadows west")
word(r"across the snow", "across the fields", 2); word(r"over the snow", "over the fields"); word(r"in the snow", "in the grass", 8)
