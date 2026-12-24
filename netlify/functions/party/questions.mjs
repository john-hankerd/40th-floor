import {addWeekend} from './weekend.mjs';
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

export const difficult=new Set();
addWeekend(trivia,difficult);

vote.push(...`accidentally wrap the scissors inside a gift?
get interviewed on the news in their pajamas?
convince a stranger they’re old friends?
come back from camping with more stuff than they took?
turn a board game into a family feud?
win a race on a shopping cart?
build a snowman taller than the house?
make a new friend in a checkout line?
eat dessert before anyone sits down?
start a group chat and immediately mute it?
bring a karaoke machine to a quiet dinner?
get stopped at the airport with a suitcase full of snacks?
tell the same story twice in one evening?
become the mayor of a tiny island?
use a leaf blower to clear snow off a car?
get a standing ovation for a terrible joke?
find a way to grill dinner in a blizzard?
take a nap during a fireworks show?
organize a vacation entirely around food?
show up for a hike in flip-flops?
make the dog its own holiday dinner?
bring matching shirts for everyone on a road trip?
win a dance contest without getting out of a chair?
guess a gift by shaking it once?
run into someone they know on the moon?
turn leftovers into a gourmet meal?
invent a new rule halfway through a game?
survive longest without a phone?
take a wrong turn and end up in Canada?
turn a quick goodbye into an extra hour?
be first in line for a midnight pancake breakfast?
secretly train for next year’s trivia night?`.split('\n'));

const lines=text=>text.split('\n').map(row=>row.split('|'));
closest.push(...lines(`What do the numbers on an eight-sided die add up to, using 1 through 8?|36
How many laps around the Indianapolis Motor Speedway make up the full Indy 500?|200
How many letters are in the English alphabet if you count both upper and lowercase forms separately?|52
How many years passed between US independence in 1776 and the first Moon landing?|193
How many seconds does a 12-minute quarter last?|720
How many legs do twelve spiders have altogether?|96
How many stars were on the US flag in 1915?|48
How many black keys are on a standard 88-key piano?|36
What is the sum of the numbers from 1 to 50?|1275
How many feet are in a standard US football field including both end zones?|360
How many years are in a millennium?|1000
How many tablespoons make one US cup?|16
How many ounces of weight are in 15 pounds?|240
How many notes are in two octaves of a chromatic scale, counting both endpoints?|25
How many spaces are on a classic Monopoly board?|40
How many tiles are in a double-six domino set?|28
How many dots are on all the tiles in a double-six domino set?|168
How many holes are played in four full rounds of golf on a standard course?|72
How many players start a soccer match on the field across both teams at full strength?|22
What year was the first Toy Story movie released?|1995
How many miles per hour does the DeLorean need for time travel in Back to the Future?|88
How many total wheels do six tricycles and five bicycles have?|28
How many square inches are in one square foot?|144
How many seconds are there in one hour and one minute?|3660
How many seats are in the US Senate when full?|100
How many countries share a land border with the contiguous United States?|2
How many feet are in a 5-yard penalty?|15
How many cards are in a standard tarot deck?|78
How many minutes are in February in a leap year?|41760
How many total squares make up all six faces of a 3×3 Rubik’s Cube?|54
How many points is the letter Q worth in English Scrabble?|10
How many months are there in 18 years?|216`).map(([text,n])=>[text,Number(n)]));

spotlight.push(...lines(`What’s the best part of Christmas morning?|Stockings|Coffee|Kids opening gifts|Sleeping in
You have to perform tonight. What’s your act?|Magic|Comedy|Singing|A dance routine
Which seat at the movies is yours?|Front row|Dead center|Back row|Aisle
Pick your dream backyard.|Pool|Firepit|Flower garden|Outdoor kitchen
Which treat would you hide for yourself?|Brownies|Caramel popcorn|Fudge|Sugar cookies
What would you bring to a deserted island?|A knife|A fishing pole|A hammock|A satellite phone
Which holiday job would you claim?|Lights|Cooking|Gift wrapping|Quality control
Which animal would you be for a day?|Eagle|House cat|Dolphin|Bear
Which Olympic event would you try?|Curling|Diving|Bobsled|Archery
Who would you be on a reality show?|The strategist|The peacemaker|The comic relief|First one out
How would you spend a surprise $100?|Dinner out|Something practical|A gift for someone|Save it
What belongs on a perfect pizza?|Pepperoni|Pineapple|Mushrooms|Just cheese
Choose a cabin weekend activity.|Fishing|Hiking|Reading|Cards
What’s your ideal New Year’s Eve?|Big party|Dinner for two|Family games|Bed by ten
Which era would you visit for a day?|Ancient Egypt|Wild West|The 1950s|The distant future
Pick a movie for a snow day.|Comedy|Mystery|Action|Romance
Which would you rather learn?|Guitar|A new language|Woodworking|Baking
How would you travel across the country?|Train|RV|Convertible|Airplane
Choose a fair food.|Corn dog|Elephant ear|Cotton candy|French fries
What would you name a boat?|No Plans|The Getaway|Whatever Floats|Just One More
Choose a game for a family tournament.|Bocce|Cornhole|Euchre|Charades
Which sound would you wake up to?|Ocean waves|Birds|Rain|Coffee brewing
What would you buy at a garage sale?|Tools|Old records|Furniture|Nothing
Pick a winter superpower.|Never feel cold|Dry socks forever|Instant hot cocoa|Snow melts on command
Where would you build a secret room?|Behind a bookcase|Under the stairs|In the attic|Below the garage
Which skill would save you on a game show?|Fast hands|Good memory|Lucky guesses|Knowing people
Pick a new family tradition.|Pajama breakfast|Cookie contest|Midnight sledding|Ugly sweater parade
Which snack disappears first around you?|Chips|Popcorn|Pretzels|Chocolate
What do you do on a long flight?|Sleep|Watch movies|Read|Chat
Pick a holiday decoration.|Twinkle lights|Big red bows|Inflatable snowman|Homemade ornaments
Which table would you join at a potluck?|Appetizers|Main dishes|Desserts|The kids’ table
What’s your first move on a snow day?|Go back to bed|Check the roads|Start a fire|Head outside
What would you want named after you?|A sandwich|A street|A holiday|A star
Choose your parade role.|Grand marshal|Float builder|Band member|Candy catcher
Pick a souvenir.|Magnet|T-shirt|Local snack|Photograph
What makes a road trip great?|The playlist|The scenery|The company|The snacks
Your team needs a mascot. Pick one.|Raccoon|Moose|Penguin|Squirrel
What gets you out on the dance floor?|A line dance|Disco|Country|Nothing`));

export const either=lines(`Give up chocolate|Give up cheese
A white Christmas|A sunny beach Christmas
Never wrap another gift|Never wash another dish
Talk to animals|Speak every human language
Always be 10 minutes early|Always be exactly on time
Sing every answer|Dance every entrance
A tree that decorates itself|A driveway that shovels itself
Live in a treehouse|Live on a houseboat
Find $50 in a coat|Get a surprise day off
Only sweet snacks|Only salty snacks
Camp under the stars|Stay in a fancy hotel
Be able to rewind time|Be able to pause time
Wear a cape every day|Wear a crown every day
Build a snow fort|Build a sandcastle
Host the party|Be the first guest
Take a trip to space|Explore the deep ocean
Always have cold feet|Always have messy hair
Free pizza for life|Free tacos for life
Ride a giant duck|Drive a tiny train
Win a cooking contest|Win a talent show
Drive through a blizzard|Wait it out at a diner
Breakfast for dinner|Dinner for breakfast
Give up your car for a week|Give up your phone for a week
Be famous for one day|Go invisible for one day
Get stuck in a library|Get stuck in a toy store
Always whisper|Always shout
Holiday lights all year|Holiday music all year
Have a personal chef|Have a personal driver
Visit your past|Visit your future
Never wait in line|Never sit in traffic
Have a pet dragon|Have a pet unicorn
Only watch comedies|Only watch mysteries
Tell the opening joke|Give the closing toast
Win with your best friend|Beat your best friend
Read minds for an hour|Fly for an hour
Start the snowball fight|Start the food fight
Watch the sunrise|Watch the sunset
Dance in the rain|Sled in the dark
Be the funniest in the room|Be the best storyteller
Have no homework ever|Have no chores ever
Spend a week in the mountains|Spend a week by a lake
Eat only crunchy foods|Eat only soft foods
Lose every sock|Lose every lid
Play cards until dawn|Get up for an early hike
Be in a parade|Watch from a balcony
Trade jobs with a friend|Trade houses with a friend
Only take selfies|Only take group photos
Open one big present|Open ten tiny presents`).map(([a,b])=>['Which would you rather choose?',a,b]);

export const scramble=`SLEIGH COOKIE GINGER WINTER CANDLE MITTEN FROSTY RIBBON FAMILY HOLLY JOLLY PARTY GIFTS BELLS ANGEL LIGHT SKATE COCOA STARS CANDY ELVES SANTA SCARF GLOVE FUDGE LAUGH MUSIC DANCE TOAST CHEER SNOWY PIANO CABIN MOVIE MAGIC TIGER BACON MAPLE BEACH LEMON HORSE TRAIN GRAPE ROBOT PIZZA APPLE WATER BREAD STORM CLOCK CAMPER TURKEY DINNER WREATH CAROLS ICICLE SKIING SNOWMAN GARLAND PRESENT POPCORN CHIMNEY HOLIDAY BALLOON SPARKLE SNOWING ORNAMENT MIDNIGHT REINDEER STOCKING TOGETHER SNOWBALL BASEBALL FOOTBALL SANDWICH MICHIGAN BIRTHDAY CARNIVAL MOUNTAIN SQUIRREL CUPCAKE PANCAKE WAFFLE FLOWER SPRING SUMMER AUTUMN PICKLE ROCKET PLANET MONKEY CAMERA POTATO SUNDAY`.split(' ');
export const hunt='🐪🐫 🍊🍋 🐯🦁 🐕🐈 🐶🐱 🍎🍏 🐮🐷 🐸🐢 🌝🌞 📕📗 🎅🎄 🍩🍪 🐭🐹 🍉🍓 🐟🐠 🚓🚕 🌻🌼 🍰🧁 🥕🌽 🐵🐻 🏀🏐 🚌🚎 🍄🌷 🔔🎁 🐝🐞 🦊🐺 🍇🍒 🎈🎀 🍑🍅 🧀🍕 🌲🌳 🐙🦑 🥁🎸 ⛵🚤 🏆🏅 🚂🚜 🐔🐧 🐴🦄 👑🎩 🍦🍧 🥑🥝 🚀🚁 💙💜 🐳🐬 🦋🐛 ⏰⌚ 🌎🌍 🍌🍍'.split(' ').map(pair=>Array.from(pair));
export const icons=Array.from('🍎🍕🍪🍋🍇🐸🐱🐶🐵🐧🎄🎁🎈🎩🎸🚀🚗🚲🎯🏀🏆🌈🌙🌻⭐🔔⏰🐝👑🐢');
