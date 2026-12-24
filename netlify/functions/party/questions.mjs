// The first option is the key. Only shuffled choices travel to the players.
const packs = {
"Christmas": `What do you traditionally hang by the fireplace on Christmas Eve?|Stockings|Mittens|Wreaths|Candy bowls
Which plant is associated with a holiday kiss?|Mistletoe|Holly|Ivy|Poinsettia
In The Nutcracker, which army does the Nutcracker fight?|Mice|Elves|Penguins|Snowmen
What is the first name of Dickens’s Mr. Scrooge?|Ebenezer|Edgar|Edmund|Edward
What color are the berries on traditional European mistletoe?|White|Red|Blue|Yellow
Which of these is a Christmas tree decoration made of thin shiny strands?|Tinsel|Felt|Bunting|Burlap
Which of these spices gives gingerbread its name?|Ginger|Cloves|Cinnamon|Cardamom
What do the three wise men bring along with gold and myrrh?|Frankincense|Silver|Silk|Perfume bottles
Which country gives London’s Trafalgar Square its Christmas tree each year?|Norway|Canada|Switzerland|Iceland
Where does the family fly for Christmas in the first Home Alone movie?|Paris|London|Miami|Rome
Which of these animals pulls Santa’s sleigh in the classic Christmas story?|Reindeer|Moose|Horses|Polar bears
What is a traditional Yule log cake shaped like?|A piece of wood|A candle|A star|A bell
Which day follows Christmas Day in the UK?|Boxing Day|May Day|Guy Fawkes Day|Twelfth Night
What kind of calendar counts down the days to Christmas?|Advent|Lunar|Fiscal|Julian
Which of these plants has showy red leaves called bracts?|Poinsettia|Rosemary|Fir|Holly`,
"New Year": `Which city drops a ball in Times Square on New Year’s Eve?|New York City|Boston|Chicago|Philadelphia
What do people in Spain traditionally eat twelve of at midnight?|Grapes|Olives|Almonds|Cherries
How many seconds are in the last five minutes of the year?|300|500|240|360
Which of these cities rings in January 1 first?|Sydney|London|New York|Los Angeles
What is the Scottish celebration of New Year called?|Hogmanay|Burns Night|Beltane|Highland Games
Which month is named after the Roman god Janus?|January|June|March|August
Which food is associated with New Year’s luck in the American South?|Black-eyed peas|Raspberries|Corn flakes|Peanuts
What is a promise you make to yourself for the coming year called?|A resolution|A reservation|A renovation|A revolution
Which California city hosts the Rose Parade?|Pasadena|San Diego|Sacramento|Fresno
If January 1 is a Monday, what day is January 8?|Monday|Sunday|Tuesday|Wednesday
How many days are in a leap year?|366|364|365|367
If the clock shows 11:47 p.m., how long until midnight?|13 minutes|17 minutes|23 minutes|3 minutes
What is the last month of the year on a standard US calendar?|December|November|January|February
What is the first day of the year written as MM/DD?|01/01|12/31|01/31|10/10
Which country is home to the New Year’s Eve fireworks over Sydney Harbour?|Australia|New Zealand|England|Canada`,
"Wild things": `What is the biggest animal alive today?|Blue whale|Elephant|Giant squid|Whale shark
Which animal has three hearts?|Octopus|Giraffe|Turtle|Dolphin
Which bird is famous for flying backward?|Hummingbird|Pelican|Eagle|Owl
What does a caterpillar become after its chrysalis stage?|Butterfly|Frog|Ladybug|Dragonfly
Which is the only mammal capable of true flight?|Bat|Flying squirrel|Sugar glider|Flying fox lemur
What color is a polar bear’s skin under its fur?|Black|White|Pink|Blue
Which animal is known for building dams?|Beaver|Otter|Muskrat|Badger
Which creature tastes food with its feet?|Butterfly|Shark|Kangaroo|Horse
Which of these is a marsupial?|Koala|Panda|Rabbit|Sloth
What is a group of lions called?|Pride|Pod|Flock|Pack
Which animal has fingerprints remarkably similar to ours?|Koala|Dog|Penguin|Seal
What do giant pandas mostly eat?|Bamboo|Fish|Berries|Grasshoppers`,
"Snack attack": `What gives a pickle its start in life?|Cucumber|Celery|Zucchini|Pepper
What makes popcorn pop when heated?|Steam inside the kernel|Melting sugar|Salt crystals|Air outside the kernel
Which nut is the main ingredient in marzipan?|Almond|Peanut|Pecan|Walnut
Which fruit is dried to make a raisin?|Grape|Plum|Cherry|Fig
What is the main ingredient in traditional hummus?|Chickpeas|Potatoes|White rice|Peas
What is the main ingredient in guacamole?|Avocado|Cucumber|Lime|Lettuce
Which of these grows underground?|Peanut|Apple|Cashew|Pear
Which cheese is traditionally used on a Margherita pizza?|Mozzarella|Swiss|Gouda|Cheddar
What type of animal makes honey?|Bee|Antelope|Cricket|Rabbit
Which fruit traditionally goes into a banana split?|Banana|Grapefruit|Mango|Coconut
What is tofu made from?|Soybeans|Rice|Eggs|Corn
What are the three classic Neapolitan ice cream flavors?|Chocolate, vanilla, strawberry|Vanilla, mint, peach|Chocolate, coffee, cherry|Lemon, strawberry, peach`,
"Game day": `How many points is a touchdown worth before the extra point?|6|3|7|8
Which sport uses a shuttlecock?|Badminton|Squash|Tennis|Pickleball
How many strikes make a perfect ten-pin bowling game?|12|10|11|15
In baseball, how many outs end a half-inning?|3|2|4|6
In bocce, what is the small target ball commonly called?|Pallino|Puck|Birdie|Striker
Which sport uses a pommel horse?|Gymnastics|Polo|Rodeo|Fencing
What does “love” mean in tennis scoring?|Zero|Tie|Match point|Fifteen
In golf, what is one stroke under par called?|Birdie|Bogey|Eagle|Ace
How many players from one basketball team are normally on the court?|5|6|7|4
Which sport awards the Stanley Cup?|Ice hockey|Football|Baseball|Curling
How many rings are in the Olympic symbol?|5|4|6|7
Which sport uses a penalty kick from 12 yards out?|Soccer|Rugby|Baseball|Cricket`,
"On screen": `In The Wizard of Oz, what does the Scarecrow want?|A brain|Courage|A heart|A bicycle
Which movie is set at a theme park filled with recreated dinosaurs?|Jurassic Park|King Kong|Ice Age|Jaws
What instrument does the boy play in Coco?|Guitar|Piano|Flute|Trumpet
In Finding Nemo, what kind of fish is Nemo?|Clownfish|Goldfish|Swordfish|Angelfish
Which movie features a time machine made from a car?|Back to the Future|Speed|Twister|The Italian Job
What sport is played in The Sandlot?|Baseball|Football|Hockey|Soccer
What kind of animal is the star of the movie Babe?|Pig|Cow|Horse|Puppy
In Up, what lifts the house off the ground?|Balloons|Helicopters|Kites|Rockets
What kind of creature is the title character in Shrek?|Ogre|Dragon|Giant|Troll
In Ratatouille, what job does the rat dream of doing?|Chef|Singer|Doctor|Pilot
What color is the brick road in The Wizard of Oz?|Yellow|Red|Blue|Green
Which instrument has black and white keys in the movie Big’s toy store scene?|Piano|Violin|Harp|Drum`,
"Road trip": `Which state looks like a mitten on a map?|Michigan|Florida|Maine|Wisconsin
Which Great Lake is entirely inside the United States?|Michigan|Erie|Huron|Superior
Which US state is the Grand Canyon in?|Arizona|Utah|Texas|Nevada
Which country has a maple leaf on its flag?|Canada|Mexico|Japan|Denmark
What is the capital of Michigan?|Lansing|Detroit|Grand Rapids|Ann Arbor
Which continent is the Sahara Desert on?|Africa|Asia|Australia|South America
Which country is shaped like a boot?|Italy|Spain|Greece|Portugal
Which ocean lies off California’s coast?|Pacific|Arctic|Atlantic|Indian
What bridge connects Michigan’s two peninsulas?|Mackinac Bridge|Golden Gate Bridge|Brooklyn Bridge|Ambassador Bridge
Which city is home to the Eiffel Tower?|Paris|Berlin|Madrid|Vienna
Which country is home to the Great Barrier Reef?|Australia|Brazil|Japan|Egypt
Which of these states borders only one other US state?|Maine|Michigan|Florida|Washington`,
"Brain freeze": `Which planet is largest in our solar system?|Jupiter|Saturn|Mars|Earth
Which shape has eight sides?|Octagon|Hexagon|Pentagon|Heptagon
How many months have at least 28 days?|12|1|6|11
What color do you get by mixing blue and yellow paint?|Green|Purple|Orange|Pink
Which of these is a prime number?|17|21|27|33
What comes next in 2, 4, 8, 16…?|32|18|20|24
Which word is spelled the same backward?|Racecar|Scooter|Bicycle|Rocket
How much is a baker’s dozen?|13|11|12|14
What do you call water in its solid form?|Ice|Steam|Mist|Dew
If you pass the person in second place, what place are you in?|Second|First|Third|Last
Which planet is often called the Red Planet?|Mars|Venus|Mercury|Neptune
How many quarters add up to five dollars?|20|25|15|10`
};
export const trivia = Object.fromEntries(Object.entries(packs).map(([k,v])=>[k,v.split('\n').map(s=>s.split('|'))]));
export const vote = [
 'trip over a bike while it’s standing still?', 'start a snowball fight and immediately surrender?',
 'drive off with a coffee cup on the roof?', 'fall asleep before midnight on New Year’s Eve?',
 'wrap a present and forget who it’s for?', 'give a five-minute speech at the kids’ table?',
 'get the whole room dancing?', 'bring a suitcase for a one-night trip?',
 'win a cooking show with three ingredients?', 'adopt a stray animal on vacation?',
 'accidentally send a text to the person it’s about?', 'sneak the last cookie and blame the dog?',
 'get lost while following GPS?', 'keep a straight face during a prank?',
 'show up to a costume party on the wrong day?', 'still have holiday lights up in July?'
];
export const closest = [
 ['How many minutes are in one week?',10080], ['How many keys are on a standard full-size piano?',88],
 ['How many gifts are given in total across all twelve days of the classic Christmas song, counting repeats?',364],
 ['How many dots are on a pair of standard dice altogether?',42], ['How many inches are in 12 feet?',144],
 ['How many bones are in a typical adult human skeleton?',206], ['How many squares of all sizes are on an 8×8 chessboard?',204],
 ['How many feet are in a mile?',5280], ['How many red and white stripes are on the US flag?',13],
 ['How many total points is a perfect game of ten-pin bowling?',300],
 ['How many hours are there in a non-leap year?',8760], ['How many tiles come in a standard English Scrabble set?',100],
 ['How many seconds are in a full day?',86400], ['How many cards are in three standard decks without jokers?',156],
 ['In what year did the first people walk on the Moon?',1969], ['How many faces does a cube have?',6]
];
export const spotlight = [
 ['Which superpower would you pick?', 'Flying','Invisibility','Teleporting','Talking to animals'],
 ['What sounds like the best getaway?', 'A beach','A mountain cabin','A big city','A cruise'],
 ['You get a year’s supply. What do you pick?', 'Pizza','Ice cream','Coffee','Tacos'],
 ['Which job would you try for a day?', 'Movie star','Astronaut','Zookeeper','Race car driver'],
 ['Which chore would you retire forever?', 'Laundry','Dishes','Vacuuming','Shoveling snow'],
 ['Where would we find you at a party?', 'By the snacks','On the dance floor','With the pets','Running the games'],
 ['Which seat do you take on a road trip?', 'Driver','Navigator','Back-seat DJ','Anywhere I can nap'],
 ['Which prize would you want most?', 'A new car','World travel','Free groceries','A personal chef'],
 ['Which breakfast would you choose?', 'Pancakes','Bacon and eggs','Cold pizza','A smoothie'],
 ['Which would you enter?', 'A talent show','A pie contest','A marathon','A trivia tournament']
];
