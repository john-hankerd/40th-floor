// Append-only. Persisted decks refer to the index within each category.
// A leading * marks a harder question. Each group supplies plausible distractors.
export function addWeekend(trivia, difficult){
  function put(cat, prompt, answer, others){
    if(prompt.startsWith('*')){
      prompt=prompt.slice(1);
      difficult.add(prompt);
    }
    (trivia[cat]??=[]).push([prompt,answer,...others]);
  }
  function cards(cat, lines){
    for(const line of lines.trim().split('\n')){
      const [question,answer,...others]=line.split('|');
      put(cat,question,answer,others);
    }
  }
  function group(cat, template, data){
    const rows=data.split('|').map(pair=>pair.split('='));
    rows.forEach(([key,answer],i)=>{
      const others=[];
      // Use nearby entries on both sides so the date key isn't always earliest.
      for(let step=1;step<rows.length && others.length<3;step++){
        const offsets=i%2?[step,-step]:[-step,step];
        for(const offset of offsets){
          const option=rows[i+offset]?.[1];
          if(option && option!==answer && !others.includes(option))others.push(option);
          if(others.length===3)break;
        }
      }
      put(cat,(key.startsWith('*')?'*':'')+template.replace('#',key.replace(/^\*/,'')),answer,others);
    });
  }

  cards('Christmas',`
In Elf, what department store hires Buddy?|Gimbels|Macy’s|Bloomingdale’s|Saks
What’s Kevin’s last name in Home Alone?|McCallister|Griswold|Parker|Bailey
In The Santa Clause, what is Scott’s surname?|Calvin|Claus|Kringle|Wilson
What does Ralphie want most in A Christmas Story?|A BB gun|A sled|A train set|A bike
Which pet goes along on the Grinch’s sleigh ride?|Max|Rex|Duke|Buddy
*Who narrates the original 1966 Grinch TV special?|Boris Karloff|Vincent Price|Orson Welles|Burl Ives
*In It’s a Wonderful Life, what is the angel’s name?|Clarence|Gabriel|Henry|Joseph
What is the first gift of Christmas in The Polar Express?|A sleigh bell|A train ticket|A toy engine|A watch
Which Peanuts character directs the Christmas play?|Charlie Brown|Linus|Lucy|Schroeder
*What town does George Bailey call home?|Bedford Falls|Pottersville|Hawkins|Mayberry
In Christmas Vacation, who gets a jelly club membership?|Clark|Eddie|Rusty|Uncle Lewis
What turns Frosty into a living snowman?|A magic hat|A scarf|A broomstick|A wishbone
Which reindeer shares a name with a Valentine’s Day figure?|Cupid|Dancer|Prancer|Comet
*Who composed the music for The Nutcracker ballet?|Tchaikovsky|Mozart|Chopin|Debussy
Which ghost visits Scrooge before the three Christmas spirits?|Jacob Marley|Bob Cratchit|Tiny Tim|Fezziwig
*What is the first name of Scrooge’s clerk?|Bob|Fred|Jacob|Tim
*What is a Christingle usually built around?|An orange|A pinecone|A pear|A star
Which tree keeps its needles all winter?|Fraser fir|Sugar maple|White oak|Paper birch
Which seasonal drink traditionally contains beaten eggs?|Eggnog|Mulled cider|Hot chocolate|Punch
*What is the white layer under a clementine’s orange peel called?|Pith|Zest|Rind|Pulp
Which of these is a striped hook-shaped sweet?|Candy cane|Gumdrop|Truffle|Taffy
Which animal is Mary often shown riding on the way to Bethlehem?|Donkey|Camel|Horse|Ox
What is the name of the Jewish festival of lights?|Hanukkah|Purim|Passover|Sukkot
Which holiday begins on December 26 and lasts seven days?|Kwanzaa|Diwali|Hanukkah|Advent
How many candles does a standard Advent wreath have around its edge?|Four|Five|Seven|Eight
*In which century was A Christmas Carol first published?|19th|18th|17th|20th
Which city is the traditional birthplace of Jesus?|Bethlehem|Nazareth|Jerusalem|Jericho
Which word means Christmas in Spanish?|Navidad|Noche|Estrella|Invierno
What is the French word for Christmas?|Noël|Neige|Hiver|Étoile
*What do Italians call Christmas Eve, literally “the vigil”?|La Vigilia|La Pasqua|Il Natale|La Befana
*In the original 1947 Miracle on 34th Street, who plays Kris Kringle?|Edmund Gwenn|James Stewart|Bing Crosby|Cary Grant
What does the Grinch’s heart do at the end of the story?|Grows three sizes|Turns blue|Freezes over|Shrinks two sizes
Who is the Pumpkin King in The Nightmare Before Christmas?|Jack Skellington|Oogie Boogie|Zero|Sandy Claws
What is the name of Rudolph’s elf friend who wants to be a dentist?|Hermey|Yukon|Bernard|Jingle
*Who illustrated the first edition of A Christmas Carol?|John Leech|Arthur Rackham|John Tenniel|Beatrix Potter
Which holiday berry grows on low vines in bogs?|Cranberry|Cherry|Currant|Pomegranate
Which flavor is traditional for red and white candy canes?|Peppermint|Vanilla|Cinnamon|Licorice
Which round decoration might you hang on a front door?|Wreath|Garland|Tree skirt|Ornament hook`);
  group('Christmas','Which country is especially associated with #?', 'panettone at Christmas=Italy|*the Yule Lads=Iceland|the Christkindlesmarkt in Nuremberg=Germany|*the Las Posadas processions of December=Mexico|Christmas fried chicken from KFC=Japan|*the giant straw goat in Gävle=Sweden|the Rovaniemi Santa Claus Village=Finland|*the giant parol lanterns of San Fernando=Philippines|the Provençal tradition of 13 desserts=France|*the Mari Lwyd winter horse tradition=Wales');
  group('Christmas','Which actor played #?', 'Buddy in Elf=Will Ferrell|Kevin in the original Home Alone=Macaulay Culkin|Scott in The Santa Clause=Tim Allen|Clark in Christmas Vacation=Chevy Chase|*George in It’s a Wonderful Life=James Stewart|the Grinch in the 2000 live-action film=Jim Carrey|*Scrooge in The Muppet Christmas Carol=Michael Caine|*Bob Wallace in White Christmas=Bing Crosby');

  cards('New Year',`
*Which New Year’s Eve did the first Times Square ball drop take place on?|1907|1900|1924|1945
Which US time zone reaches midnight first?|Eastern|Mountain|Pacific|Central
At midnight in Detroit, what time is it in Chicago?|11 p.m.|10 p.m.|1 a.m.|Midnight
How many hours after New York does Los Angeles celebrate midnight?|3|1|2|4
*Which of these century years was a leap year?|2000|1900|1800|2100
What month had the extra day in 2024?|February|January|June|December
On which day of the week is January 1 if Christmas was a Tuesday?|Tuesday|Wednesday|Monday|Friday
How many Tuesdays can there be at most in one calendar year?|53|52|54|55
If a regular year starts on Friday, what day does it end on?|Friday|Saturday|Thursday|Sunday
*If a leap year starts on Monday, what day starts the next year?|Wednesday|Monday|Tuesday|Thursday
How many days are in the first three months of a non-leap year?|90|89|91|92
Which month ends the first quarter of the year?|March|April|February|June
What is 12:01 a.m. on a 24-hour clock?|00:01|12:01|24:01|01:00
How many ten-second countdowns fit in one hour?|360|600|60|100
How many minutes until midnight at 10:35 p.m.?|85|75|95|65
*Who wrote down the famous Scots poem Auld Lang Syne?|Robert Burns|William Blake|John Keats|Lord Byron
What does the baby in New Year cartoons usually represent?|The new year|Winter|The last month|Good luck at sea
Which figure with an hourglass represents the outgoing year?|Father Time|Jack Frost|Old King Cole|Uncle Sam
Which calendar is used for January 1 in the US today?|Gregorian|Julian|Hebrew|Lunar
*Which pope introduced the Gregorian calendar?|Gregory XIII|Gregory I|Gregory VII|Gregory IX
*What is the date of New Year’s Day in the Julian calendar in Gregorian years 1901–2099?|January 14|January 7|January 13|January 21
Which TV host launched New Year’s Rockin’ Eve in the 1970s?|Dick Clark|Johnny Carson|Ed Sullivan|Bob Barker
Which sport is the Rose Bowl famous for?|College football|Basketball|Baseball|Hockey
What covers the visible surfaces of a Rose Parade float?|Natural plant materials|Fresh roses only|Colored fabric|Painted paper
Which month is named for the Roman emperor Augustus?|August|July|October|September
Which city is famous for New Year fireworks by Big Ben?|London|Dublin|Boston|Edinburgh
*Which Pacific nation includes Kiritimati, among the first places to see the new year?|Kiribati|Tonga|Fiji|New Zealand
Which line runs mostly along 180° longitude and separates calendar dates?|International Date Line|Prime Meridian|Equator|Tropic of Cancer
Which season is it in Argentina on January 1?|Summer|Autumn|Winter|Spring
*On the Chinese zodiac cycle, how many animals come between two Years of the Dragon?|11|12|10|9
Which zodiac animal comes immediately after the Rat?|Ox|Tiger|Rabbit|Dragon
What does a traditional Chinese lucky red envelope usually hold?|Money|Candy|Tea|A poem
Besides January, which month can Chinese New Year fall in?|February|March|April|December
Which of these would you see at a polar bear plunge?|An icy swim|A sled race|A ski jump|A hockey face-off
What is the shortest day of the year in Michigan called?|Winter solstice|Spring equinox|Summer solstice|Autumn equinox
How many sides does a classic snow crystal have?|6|5|8|4
Which winter sport involves sweeping ice?|Curling|Luge|Bobsled|Speed skating
*Which country hosted the first Winter Olympics in 1924?|France|Switzerland|Norway|Canada
What can coat a road with ice even when the drops falling from the sky are liquid?|Freezing rain|Sleet|Hail|Graupel
*Which is the meteorological start of winter in the Northern Hemisphere?|December 1|December 21|January 1|November 1`);
  group('New Year','Which city rings in the new year with #?', 'fireworks over Copacabana Beach=Rio de Janeiro|a midnight show beside the Acropolis=Athens|*the Mummers Parade=Philadelphia|fireworks at the Burj Khalifa=Dubai|*the annual New Year’s Concert at the Musikverein=Vienna|the Space Needle fireworks=Seattle|a countdown beneath the Brandenburg Gate=Berlin|*Hogmanay celebrations along Princes Street=Edinburgh');
  group('New Year','Where would you celebrate # for the new year?', '*Songkran=Thailand|Tết=Vietnam|*Shōgatsu=Japan|Seollal=South Korea|*Nowruz in Tehran=Iran|*Rosh Hashanah in Tel Aviv=Israel');

  group('Wild things','Which animal is known for #?', 'black and white stripes on the savanna=Zebra|a mane and a roar=Lion|a prehensile trunk=Elephant|spitting when annoyed in the Andes=Llama|*a duck-like bill and venomous ankle spurs=Platypus|carrying its young in a pouch and hopping=Kangaroo|*making cube-shaped droppings=Wombat|a tusk that looks like a unicorn horn=Narwhal|a long neck and a spotted coat=Giraffe|*using a rock on its belly to crack shells=Sea otter|a rattle on its tail=Rattlesnake|having a zebra-striped rear and a long, dark tongue=Okapi');
  group('Wild things','What do you call a baby #?', 'goat=Kid|*swan=Cygnet|goose=Gosling|horse=Foal|deer=Fawn|kangaroo=Joey|*hare=Leveret|pig=Piglet|*pigeon=Squab|sheep=Lamb|lion=Cub|seal=Pup|whale=Calf|*alpaca=Cria');
  group('Wild things','Which animals are traditionally grouped in a “#”?', 'murder=Crows|swarm=Bees|*parliament=Owls|gaggle=Geese|*crash=Rhinoceroses|pod=Dolphins|*flamboyance=Flamingos|*tower=Giraffes|pack=Wolves|*business=Ferrets');
  cards('Wild things',`
What kind of animal is a Komodo dragon?|Lizard|Bird|Snake|Fish
*Which living bird has the largest wingspan?|Wandering albatross|Bald eagle|California condor|Mute swan
Which of these animals is native to Madagascar?|Ring-tailed lemur|Giant panda|Grizzly bear|Red kangaroo
What is a shark’s skeleton mainly made of?|Cartilage|Bone|Shell|Ivory
Which of these animals has blue blood?|Horseshoe crab|Salmon|Frog|Owl
How many legs does a lobster have, counting the claws?|10|6|8|12
*Which of these is a great ape?|Orangutan|Baboon|Gibbon|Lemur
Which living bird lays the largest egg?|Ostrich|Emu|Turkey|Condor`);

  group('Snack attack','Where would you go for the local specialty #?', 'poutine=Canada|*bibimbap=South Korea|paella=Spain|pho=Vietnam|sushi=Japan|bratwurst=Germany|*ceviche from Lima=Peru|pad thai=Thailand|*feijoada in Rio=Brazil|haggis=Scotland|*pastéis de nata=Portugal|pierogi in Kraków=Poland|tacos al pastor=Mexico|moussaka in Athens=Greece|croque monsieur=France|*butter chicken in Delhi=India');
  group('Snack attack','Which ingredient gives #?', 'traditional pesto alla genovese its green color=Basil|tzatziki its fresh crunch=Cucumber|*Earl Grey tea its citrus aroma=Bergamot|a classic piña colada its fruity juice=Pineapple|*aioli its pungent kick=Garlic|traditional yellow mustard its bright color=Turmeric|a mocha its chocolate taste=Cocoa|*traditional tahini its nutty taste=Sesame seeds|a Caesar salad its leafy base=Romaine lettuce|*traditional horchata in Valencia its nutty flavor=Tiger nuts|a classic Reuben its fermented topping=Sauerkraut|a classic caprese salad its red slices=Tomato');
  group('Snack attack','In the kitchen, what does it mean to #?', 'mince=Chop very finely|*julienne=Cut into thin matchsticks|knead=Work dough by hand|*deglaze=Loosen browned bits with liquid|sift=Pass through a fine mesh|*blanch=Briefly boil, then cool|zest=Remove the colored citrus peel|baste=Spoon liquid over cooking food|*poach=Cook gently in liquid|whisk=Beat to blend in air|dice=Cut into small cubes|broil=Cook under intense direct heat');
  cards('Snack attack',`
What kind of pasta looks like little bow ties?|Farfalle|Penne|Fusilli|Orzo
Which spice comes from the bark of a tree?|Cinnamon|Clove|Saffron|Nutmeg
*Which flower supplies saffron threads?|Crocus|Rose|Poppy|Daffodil
What is the main ingredient in a traditional pavlova base besides sugar?|Egg whites|Bread crumbs|Cream cheese|Egg yolks
What grain is used to make risotto?|Rice|Oats|Wheat|Rye
*What cheese is traditionally used in tiramisu?|Mascarpone|Feta|Brie|Provolone
Which vegetable is called an aubergine in Britain?|Eggplant|Zucchini|Turnip|Radish
What is a dried plum called?|Prune|Date|Fig|Raisin`);

  group('Game day','In which sport might you see this — #?','hat trick on the ice=Ice hockey|*flèche=Fencing|scrum at the Six Nations=Rugby|bunt=Baseball|*dismissal for leg before wicket=Cricket|free throw=Basketball|*chukka=Polo|spare=Bowling|checkmate=Chess|foul ball=Baseball|giant slalom on two skis=Alpine skiing|touchback=American football|*hog line=Curling|routine on uneven bars=Gymnastics|drop shot at Wimbledon=Tennis|sand wedge=Golf');
  group('Game day','Which US city is home to the #?', 'Tigers of baseball=Detroit|*Pirates of baseball=Pittsburgh|Red Sox=Boston|Cubs=Chicago|*Brewers=Milwaukee|Mariners=Seattle|Broncos of the NFL=Denver|*Saints of the NFL=New Orleans|Mavericks of the NBA=Dallas|*Trail Blazers=Portland|Heat of the NBA=Miami|Phillies=Philadelphia|Ravens of the NFL=Baltimore|*Predators of the NHL=Nashville|Bengals=Cincinnati|*Pacers of the NBA=Indianapolis|Falcons of the NFL=Atlanta|*Suns of the NBA=Phoenix');
  cards('Game day',`
How many innings are scheduled in a standard MLB game?|9|6|7|10
*What color jersey does the Tour de France overall leader wear?|Yellow|Green|White|Pink
On a baseball diamond, how far is it from first base to second in MLB?|90 feet|60 feet|75 feet|100 feet
How many points is a safety worth in American football?|2|1|3|6
Which tennis major is played on grass?|Wimbledon|US Open|French Open|Australian Open
*How many events are in a heptathlon?|7|5|8|10
Which chess piece can jump over others in normal play?|Knight|Queen|Bishop|Rook
*What is the maximum standard break in snooker, without a free ball?|147|180|100|150
What is the highest possible score with three darts?|180|150|120|200
*How far is a marathon in kilometers?|42.195|40.000|41.250|45.500
Which basketball star was known as Air Jordan?|Michael Jordan|Magic Johnson|Larry Bird|Kobe Bryant
How many bases does a batter touch on a home run, counting home plate?|4|3|2|5`);

  group('On screen','Who directed the film #?', 'Jaws=Steven Spielberg|*The Godfather=Francis Ford Coppola|Titanic (1997)=James Cameron|*Psycho (1960)=Alfred Hitchcock|Barbie (2023)=Greta Gerwig|*The Dark Knight=Christopher Nolan|Star Wars (1977)=George Lucas|*Get Out=Jordan Peele|*Goodfellas=Martin Scorsese|E.T. the Extra-Terrestrial=Steven Spielberg|*The Lord of the Rings trilogy=Peter Jackson|*Beetlejuice (1988)=Tim Burton');
  group('On screen','Who played #?', 'Forrest Gump=Tom Hanks|*Indiana Jones in Raiders of the Lost Ark=Harrison Ford|Katniss in The Hunger Games=Jennifer Lawrence|Jack in Titanic=Leonardo DiCaprio|*Marty McFly in Back to the Future=Michael J. Fox|Dorothy in The Wizard of Oz (1939)=Judy Garland|Mrs. Doubtfire=Robin Williams|Rocky Balboa=Sylvester Stallone|Mary Poppins in the 1964 film=Julie Andrews|*Black Panther in the 2018 movie=Chadwick Boseman|Maverick in Top Gun=Tom Cruise|*Elle Woods in Legally Blonde=Reese Witherspoon|Ferris Bueller in the 1986 movie=Matthew Broderick|*the title character in Black Adam=Dwayne Johnson|Hermione in the Harry Potter movies=Emma Watson|*Miranda Priestly in The Devil Wears Prada=Meryl Streep');
  group('On screen','Which TV show features #?', 'Central Perk=Friends|*the town of Pawnee=Parks and Recreation|Dunder Mifflin=The Office|*the town of Stars Hollow=Gilmore Girls|a bar run by Sam Malone=Cheers|*the Bluth family=Arrested Development|the town of Hawkins=Stranger Things|*the Crawley family=Downton Abbey|a chemistry teacher named Walter White=Breaking Bad|the fictional town of Mayberry=The Andy Griffith Show|*a diner called Monk’s Café=Seinfeld|a family living in Bedrock=The Flintstones|*a coffee shop called Café Nervosa=Frasier|the town of Springfield and Moe’s Tavern=The Simpsons');

  group('Road trip','Which state would you visit to see #?', 'Mount Rushmore=South Dakota|*Crater Lake National Park=Oregon|the Alamo=Texas|Acadia National Park=Maine|*Denali National Park=Alaska|the Golden Gate Bridge=California|the Space Needle=Washington|*Arches National Park=Utah|the Gateway Arch=Missouri|Graceland=Tennessee|*Carlsbad Caverns National Park=New Mexico|the Liberty Bell=Pennsylvania|the Indianapolis Motor Speedway=Indiana|*Mammoth Cave National Park=Kentucky|Walt Disney World=Florida|*the Biltmore Estate=North Carolina|Pearl Harbor=Hawaii|*Mesa Verde National Park=Colorado|the French Quarter in New Orleans=Louisiana|*Devils Tower National Monument=Wyoming');
  group('Road trip','What is the state capital of #?', 'Ohio=Columbus|*New York=Albany|Texas=Austin|California=Sacramento|*Florida=Tallahassee|Wisconsin=Madison|Illinois=Springfield|*Vermont=Montpelier|Georgia=Atlanta|*Maine=Augusta|Massachusetts=Boston|*Oregon=Salem|Colorado=Denver|Kentucky=Frankfort|*Nevada=Carson City|Arizona=Phoenix|*Washington=Olympia|Tennessee=Nashville|*Louisiana=Baton Rouge|*Missouri=Jefferson City');
  group('Road trip','Which state is nicknamed the # State?', 'Sunshine=Florida|Peach=Georgia|*Show-Me=Missouri|Lone Star=Texas|*Granite=New Hampshire|Buckeye=Ohio|Golden=California|*Badger=Wisconsin|*Keystone=Pennsylvania|Empire=New York');

  group('Around the world','What is the capital of #?', 'Canada=Ottawa|*Australia=Canberra|Brazil=Brasília|Japan=Tokyo|*New Zealand=Wellington|Argentina=Buenos Aires|South Korea=Seoul|Egypt=Cairo|*Türkiye=Ankara|Thailand=Bangkok|*Morocco=Rabat|Peru=Lima|Germany=Berlin|*Kenya=Nairobi|Norway=Oslo|Denmark=Copenhagen|*Vietnam=Hanoi|Portugal=Lisbon|*Hungary=Budapest|Poland=Warsaw|Spain=Madrid|*Iceland=Reykjavík|Greece=Athens|France=Paris|*Nigeria=Abuja|Austria=Vienna|Finland=Helsinki|*Croatia=Zagreb|Ireland=Dublin|*Cuba=Havana');
  group('Around the world','Which country is home to #?', 'Machu Picchu=Peru|*Petra=Jordan|the Taj Mahal=India|the Leaning Tower of Pisa=Italy|*Angkor Wat=Cambodia|the Sphinx at Giza=Egypt|the ancient city of Chichén Itzá=Mexico|*Mount Kilimanjaro=Tanzania|the Colosseum=Italy|the Great Wall at Badaling=China|*the Serengeti National Park=Tanzania|Mount Fuji=Japan|*the Galápagos Islands=Ecuador|the Louvre=France|Stonehenge=England|*Easter Island=Chile|the Parthenon=Greece|*the Alhambra=Spain|the rock of Uluru=Australia|the Hagia Sophia=Türkiye');

  group('Michigan','Which Michigan city is associated with #?', 'the Tigers and the Red Wings=Detroit|the University of Michigan’s Big House=Ann Arbor|*the Curwood Castle museum=Owosso|Michigan State University=East Lansing|the National Cherry Festival=Traverse City|the Henry Ford Museum of American Innovation=Dearborn|the Tulip Time festival=Holland|*the Soo Locks=Sault Ste. Marie|Bronner’s Christmas Wonderland=Frankenmuth|*Western Michigan University=Kalamazoo|the Frederik Meijer Gardens & Sculpture Park=Grand Rapids|*Northern Michigan University=Marquette|Central Michigan University=Mount Pleasant|*the Kellogg cereal company’s founding=Battle Creek|*Michigan Technological University=Houghton|the Lugnuts minor league baseball team=Lansing|*the Gerald R. Ford Presidential Museum=Grand Rapids|the birthplace of General Motors=Flint');
  cards('Michigan',`
Which Great Lake is the largest by surface area?|Superior|Huron|Michigan|Erie
Which Great Lake is the shallowest?|Erie|Huron|Ontario|Superior
Which Great Lake doesn’t border Michigan?|Ontario|Erie|Huron|Superior
Which aquatic animal gives Detroit’s hockey fans a famous playoff tradition?|Octopus|Lobster|Salmon|Crab
*What type of fossil is a Petoskey stone?|Coral|Trilobite|Clam|Fern
*Which river runs through downtown Owosso?|Shiawassee|Saginaw|Grand|Clinton
Which city is just across the Detroit River from Detroit?|Windsor|Toronto|Hamilton|Sarnia
Which island is known for fudge and horse-drawn carriages?|Mackinac Island|Isle Royale|Belle Isle|Drummond Island
What is a Yooper?|A person from the Upper Peninsula|A lake trout|A ferry captain|A snowplow
*Which tree is Michigan’s state tree?|Eastern white pine|Sugar maple|Red oak|Black spruce
Which Michigan team wears the Old English D?|Tigers|Lions|Pistons|Red Wings
Which city gave Motown Records its start?|Detroit|Flint|Kalamazoo|Lansing
*In which year did Michigan become a state?|1837|1812|1848|1861
Which meat-filled hand pie is a U.P. favorite?|Pasty|Cannoli|Éclair|Crêpe
*Which Great Lake surrounds Isle Royale?|Superior|Huron|Michigan|Ontario
The Sleeping Bear Dunes overlook which lake?|Michigan|Superior|Erie|Huron
Which Great Lakes are connected by the Straits of Mackinac?|Michigan and Huron|Superior and Erie|Huron and Erie|Superior and Michigan
*Which two towns are connected by the Mackinac Bridge?|Mackinaw City and St. Ignace|Petoskey and Marquette|Grayling and Munising|Cheboygan and Escanaba
Which peninsula is home to Pictured Rocks National Lakeshore?|Upper Peninsula|Lower Peninsula|Leelanau Peninsula|Old Mission Peninsula
*Which ship sank in Lake Superior in November 1975?|Edmund Fitzgerald|Titanic|Lusitania|Andrea Doria
Which Michigan soft drink is a ginger soda?|Vernors|Faygo Redpop|Squirt|Towne Club Grape
*Which county includes both Owosso and Corunna?|Shiawassee|Genesee|Ingham|Livingston`);

  group('Music','Which act recorded “#”?', 'Dancing Queen=ABBA|Thriller=Michael Jackson|Bohemian Rhapsody=Queen|*Dreams (1977)=Fleetwood Mac|Sweet Caroline=Neil Diamond|Piano Man=Billy Joel|Jolene (1973)=Dolly Parton|*Mr. Brightside=The Killers|Born in the U.S.A.=Bruce Springsteen|Purple Rain=Prince|*September (1978)=Earth, Wind & Fire|Beat It (1982 album track)=Michael Jackson|I Want It That Way=Backstreet Boys|*Waterfalls (1995)=TLC|Rolling in the Deep=Adele|Girls Just Want to Have Fun (1983)=Cyndi Lauper|Single Ladies=Beyoncé|*Take On Me (1985)=a-ha|Shake It Off (2014)=Taylor Swift|*Fast Car (1988)=Tracy Chapman|Ring of Fire (1963)=Johnny Cash|*The Gambler (1978 chart-topping version)=Kenny Rogers|Rocket Man=Elton John|Hey Jude=The Beatles|*Superstition (1972)=Stevie Wonder|Cruel Summer (1983)=Bananarama|*Respect (1967)=Aretha Franklin|Friends in Low Places=Garth Brooks|Hotel California=Eagles|*No Scrubs=TLC');
  group('Music','Which instrument #?', 'has a large sliding tube and a brass bell=Trombone|*is the largest common bowed string in an orchestra=Double bass|uses two sticks to strike wooden bars=Xylophone|*uses a double reed and gives the orchestra its tuning A=Oboe|has keys, pedals and strings struck by hammers=Piano|is the highest-pitched member of the standard orchestral string section=Violin|*has a coiled brass tube and a hand inside the bell=French horn|is often called a mouth organ=Harmonica|*has a bag and several drones in the Scottish Highlands=Bagpipes|has bellows and often a piano keyboard=Accordion');
  group('Music','Who composed #?', 'the Fifth Symphony with its famous four-note opening=Beethoven|*The Four Seasons=Vivaldi|The Magic Flute=Mozart|*Clair de lune from Suite bergamasque=Debussy|*The Blue Danube=Johann Strauss II|the Brandenburg Concertos=Bach|*Rhapsody in Blue=George Gershwin|Swan Lake=Tchaikovsky');

  group('Books & art','Who wrote “#”?', 'Charlotte’s Web=E. B. White|The Hobbit=J. R. R. Tolkien|*Frankenstein=Mary Shelley|Romeo and Juliet=William Shakespeare|The Cat in the Hat=Dr. Seuss|*Pride and Prejudice=Jane Austen|The Adventures of Tom Sawyer=Mark Twain|Matilda=Roald Dahl|*Jane Eyre=Charlotte Brontë|The Lion, the Witch and the Wardrobe=C. S. Lewis|*The Great Gatsby=F. Scott Fitzgerald|The Hunger Games=Suzanne Collins|*The Catcher in the Rye=J. D. Salinger|A Christmas Carol=Charles Dickens|Little Women=Louisa May Alcott|*The Old Man and the Sea=Ernest Hemingway|The Very Hungry Caterpillar=Eric Carle|*The Secret Garden=Frances Hodgson Burnett|The Tale of Peter Rabbit=Beatrix Potter|*The War of the Worlds=H. G. Wells|To Kill a Mockingbird=Harper Lee|*Murder on the Orient Express=Agatha Christie|The Wonderful Wizard of Oz=L. Frank Baum|*Moby-Dick=Herman Melville|The Jungle Book=Rudyard Kipling|*The Wind in the Willows=Kenneth Grahame');
  group('Books & art','Who painted #?', 'the Mona Lisa=Leonardo da Vinci|The Starry Night=Vincent van Gogh|*The Scream=Edvard Munch|the Water Lilies series=Claude Monet|*Girl with a Pearl Earring=Johannes Vermeer|the Sistine Chapel ceiling=Michelangelo|*American Gothic=Grant Wood|the melting clocks in The Persistence of Memory=Salvador Dalí|*Guernica=Pablo Picasso|*The Birth of Venus in the Uffizi=Sandro Botticelli|*The Night Watch=Rembrandt|*Nighthawks=Edward Hopper');
  group('Books & art','Which book features #?', 'a rabbit hole and a tea party=Alice’s Adventures in Wonderland|a bear from the Hundred Acre Wood=Winnie-the-Pooh|*a pirate named Long John Silver=Treasure Island|a boy who refuses to grow up in Neverland=Peter Pan|*a shipwreck survivor and a friend named Friday=Robinson Crusoe|a wooden puppet whose nose grows=Pinocchio|*the town of Avonlea=Anne of Green Gables|the town of Whoville and a stolen feast=How the Grinch Stole Christmas!');

  group('Science lab','Which element has the symbol #?', 'O=Oxygen|H=Hydrogen|*K=Potassium|He=Helium|Fe=Iron|*Ag=Silver|Au=Gold|Na=Sodium|C=Carbon|*Sn=Tin|N=Nitrogen|Ca=Calcium|*W=Tungsten|Al=Aluminum|*Pb=Lead|Ne=Neon|Cu=Copper|*Hg=Mercury|Cl=Chlorine|*Sb=Antimony|Zn=Zinc|*Si=Silicon|Mg=Magnesium|*Mn=Manganese');
  group('Science lab','What do you measure in #?', 'volts=Electric potential difference|*newtons=Force|kilograms=Mass|watts=Power|*pascals=Pressure|degrees Celsius=Temperature|*joules=Energy|liters=Volume|meters=Length|*hertz=Frequency|amperes=Electric current|*ohms=Resistance');
  group('Science lab','Which planet #?', 'has the Great Red Spot=Jupiter|*has a moon named Titan=Saturn|is closest to the Sun=Mercury|has the hottest surface=Venus|*has moons named Phobos and Deimos=Mars|*is tilted so far it spins almost on its side=Uranus|is farthest from the Sun among the eight=Neptune|is the only one known to have life=Earth');
  cards('Science lab',`
Which organ produces insulin?|Pancreas|Liver|Heart|Kidney
*What is the smallest bone in your body?|Stapes|Patella|Ulna|Fibula
Which blood cells help fight infections?|White cells|Red cells|Platelets|Plasma
What gas makes up most of Earth’s atmosphere?|Nitrogen|Oxygen|Carbon dioxide|Helium
*What part of the brain helps coordinate balance and movement?|Cerebellum|Hypothalamus|Hippocampus|Amygdala
Which part of a plant takes in most of its water?|Roots|Flowers|Fruit|Seeds
What is it called when liquid turns into a gas at its surface?|Evaporation|Melting|Condensation|Freezing
*What do you call a solid changing directly into a gas?|Sublimation|Condensation|Deposition|Fission
Which travels faster through air?|Light|Sound|A jet plane|A bullet
Which is a unit of distance?|Light-year|Nanosecond|Kilowatt|Gram`);

  group('Time machine','In what year did #?', 'the US declare independence=1776|*the US Constitution get signed=1787|the Civil War begin in the US=1861|*Lincoln deliver the Gettysburg Address=1863|the US Civil War end=1865|*the first modern Olympic Games open in Athens=1896|the Wright brothers fly at Kitty Hawk=1903|the Titanic sink=1912|World War I begin=1914|*the World War I armistice take effect=1918|*US women gain voting rights under the 19th Amendment=1920|the Wall Street crash mark the start of the Great Depression=1929|World War II begin in Europe=1939|the attack on Pearl Harbor take place=1941|*D-Day take place in Normandy=1944|World War II end=1945|*Disneyland open in California=1955|*Sputnik 1 launch=1957|John F. Kennedy become president=1961|Martin Luther King Jr. deliver his famous speech at the March on Washington=1963|*the first Super Bowl take place=1967|the original Woodstock festival take place=1969|*the US celebrate its bicentennial=1976|the first Star Wars movie hit theaters=1977|*the Berlin Wall fall=1989|*the Soviet Union dissolve=1991|the first iPhone go on sale=2007|*London host the Summer Olympics for the third time=2012');
  group('Time machine','Who #?', 'was the first US president=George Washington|wrote the main draft of the Declaration of Independence=Thomas Jefferson|*was the fourth US president=James Madison|led the Union as president during the Civil War=Abraham Lincoln|*became president after Lincoln’s assassination=Andrew Johnson|served as US president during World War I=Woodrow Wilson|*was president when the stock market crashed in 1929=Herbert Hoover|was elected US president four times=Franklin D. Roosevelt|*succeeded FDR in 1945=Harry Truman|commanded Allied forces on D-Day=Dwight Eisenhower|was the first Catholic US president=John F. Kennedy|*signed the Civil Rights Act of 1964=Lyndon B. Johnson|resigned as US president in 1974=Richard Nixon|*was the only US president never elected president or vice president=Gerald Ford|was a peanut farmer before becoming president=Jimmy Carter|was governor of California before his 1980 presidential win=Ronald Reagan');

  cards('Brain freeze',`
Two fathers and two sons split three cookies, one each. How few people could there be?|3|4|5|6
A rooster sits on a sloped roof. Which way does its egg roll?|Roosters don’t lay eggs|Left|Right|Straight down
Which weighs more, a pound of feathers or a pound of coins?|They weigh the same|The coins|The feathers|Depends on the coins
You take two of the five apples in a bowl. How many apples do you have in your hand?|2|3|5|0
Which number is odd?|39|48|22|60
*What is the binary number 101 in decimal?|5|3|7|9
Which word becomes shorter when you add two letters?|Short|Small|Less|Tiny
*If five machines make five toys in five minutes, how long for 100 identical machines to make 100 toys?|5 minutes|20 minutes|100 minutes|1 minute
A farmer has 17 sheep. All but nine leave. How many stay?|9|8|17|0
Which letter appears twice in “week” but never in “month”?|E|K|W|M
What is the next square number after 25?|36|30|35|49
*How many handshakes if six people each shake everyone else’s hand once?|15|12|18|30
Which number is a multiple of both 3 and 5?|45|25|33|53
*Which fraction is largest?|5/8|3/5|1/2|7/12
How many cuts make eight pieces of a straight rope, without folding?|7|8|6|4
A dozen eggs minus a quarter of them leaves how many?|9|8|6|10
*What’s the smaller angle between clock hands at 3:30?|75°|90°|60°|105°
Which letter comes next in A, C, E, G…?|I|H|J|K
What is half of half of 100?|25|50|10|20
*What comes next in 1, 1, 2, 3, 5, 8…?|13|11|14|16
A pair of socks costs $3. How much for three pairs?|$9|$6|$12|$18
*A bat and ball cost $1.10 together. The bat costs $1 more. What does the ball cost?|5¢|10¢|15¢|1¢
What comes next in Monday, Wednesday, Friday… if you keep skipping a day?|Sunday|Saturday|Monday|Tuesday
Which word can you spell by rearranging LISTEN?|SILENT|TINSELLED|LITTLE|SCREEN
*How many ways can three different kids line up?|6|3|9|12
How many sides do two triangles share when they form a square along its diagonal?|1|2|3|4`);
}
