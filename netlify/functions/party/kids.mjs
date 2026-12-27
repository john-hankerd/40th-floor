// Short prompts for ages 6–10. The first choice is the key before shuffling.
// Keep each topic's order stable so returning hosts can finish their deck.
const topics={
  'Animal pals': `Which animal has a trunk it can use for a shower?|Elephant|Giraffe|Zebra
What does a tadpole grow into?|Frog|Fish|Turtle
Which bird swims but cannot fly?|Penguin|Robin|Eagle
Which animal has a pouch for its baby?|Kangaroo|Lion|Zebra
How many legs does a spider have?|8|6|10
Which animal builds a dam from sticks?|Beaver|Rabbit|Fox
What do we call a baby goat?|Kid|Cub|Pup
Which animal has black and white stripes?|Zebra|Leopard|Panda
Which animal has feathers?|Owl|Bat|Bee
Which animal is famous for its long neck?|Giraffe|Bear|Hippo
What do honeybees make from nectar?|Honey|Milk|Jam
Which animal has eight arms and lives in the sea?|Octopus|Crab|Shark
Which animal can curl up into a prickly ball?|Hedgehog|Otter|Duck
What does a chick hatch from?|An egg|A seed|A cocoon
Which animal breathes through gills?|Goldfish|Whale|Dolphin
What can a caterpillar grow into?|Butterfly|Ladybug|Spider
Which animal often sleeps hanging upside down?|Bat|Horse|Rabbit
What is a group of lions called?|Pride|Flock|School
Which animal has a hard shell on its back?|Turtle|Frog|Seal
What does a giant panda eat most of the time?|Bamboo|Fish|Acorns`,
  'Nature': `What planet do we live on?|Earth|Mars|Saturn
What falls from clouds in little flakes of ice?|Snow|Rain|Fog
Which part of a tree takes in water from the soil?|Roots|Leaves|Fruit
What do we call water when it freezes solid?|Ice|Steam|Mist
What lights up Earth during the day?|The Sun|The Moon|A flashlight
Which season comes right after summer?|Fall|Spring|Winter
What can you see in the sky when sunlight shines through rain?|A rainbow|A volcano|A comet
What grows from an acorn?|An oak tree|A rose bush|A pine tree
Which of these is the biggest?|An ocean|A pond|A puddle
What can blow a kite up into the sky?|Wind|Moonlight|A shadow
What loud sound comes after lightning?|Thunder|An echo|A whistle
Which planet is called the Red Planet?|Mars|Earth|Venus
Which part of a sunflower is usually bright yellow?|Petals|Stem|Roots
What can erupt and send out hot lava?|Volcano|Island|Valley
What happens to an ice cube in warm water?|It melts|It grows|It sprouts
What goes around Earth about once a month?|The Moon|The Sun|Saturn
Which of these is a star in space?|The Sun|Earth|The Moon
What forms when you block light with your hand?|A shadow|A rainbow|A cloud
Which plant stores water in its thick, spiny stem?|Cactus|Daisy|Fern
Which season comes between winter and summer?|Spring|Fall|Winter`,
  'Number fun': `You have 3 balloons and get 2 more. How many now?|5|4|6
How many sides does a triangle have?|3|4|5
What comes next? 2, 4, 6, 8, __|10|9|12
You have 8 grapes and eat 3. How many are left?|5|6|4
How many wheels are on two bicycles?|4|2|6
Which number is the biggest?|17|7|12
Half of 10 cookies is how many cookies?|5|4|6
A bug has 6 legs. How many legs do 2 bugs like it have?|12|8|10
How many corners does a square have?|4|3|5
How many socks are in 3 pairs?|6|3|9
What comes next? 5, 10, 15, __|20|16|25
A box has 10 crayons. You add 4. How many now?|14|13|6
How many pennies make a dime?|10|5|25
Which shape has no corners?|Circle|Square|Triangle
You split 6 berries evenly with a friend. How many each?|3|2|4
What is one more than 19?|20|18|21
Which number goes between 11 and 13?|12|10|14
A dozen eggs is how many eggs?|12|10|6
It is 2 o’clock. What time will it be in one hour?|3 o’clock|1 o’clock|4 o’clock
There are 9 ducks. Two fly away and one returns. How many now?|8|7|10`,
  'Word play': `Which word rhymes with moon?|Spoon|Sun|Star
Which word means the opposite of hot?|Cold|Warm|Sunny
What do you get if you put rain and bow together?|Rainbow|Raincoat|Snowball
Which word starts with the same sound as dog?|Duck|Cat|Goat
Which letter comes right after B?|C|A|D
Which word rhymes with cake?|Lake|Cook|Kite
Which word means the same as small?|Tiny|Huge|Tall
One mouse, two ___?|Mice|Moose|Mouses
What is the opposite of night?|Day|Dark|Sleep
Which word starts with the same sound as fish?|Fox|Ship|Dish
What letter is missing from the pet word C_T?|A|O|U
Which word names a color?|Blue|Bell|Bird
Which word rhymes with bee?|Tree|Bug|Bird
Add S to the front of TAR. What word do you get?|Star|Start|Stair
Which word means to talk very quietly?|Whisper|Shout|Cheer
What is the opposite of empty?|Full|Open|Small
Which word ends with the letter P?|Jump|Run|Kick
Which word rhymes with bright?|Kite|Brick|Blue
Which word means the same as fast?|Quick|Slow|Still
Which letter starts both pizza and panda?|P|A|D`,
  'Riddles': `I have keys but open no doors. You play me. What am I?|Piano|Drum|Flute
I have hands and a face but no arms. What am I?|Clock|Doll|Glove
I get wetter as I dry you. What am I?|Towel|Soap|Comb
I have teeth but never bite. I fix your hair. What am I?|Comb|Brush|Hat
I have four legs and a back. You sit on me. What am I?|Chair|Table|Bed
I am full of holes but can soak up water. What am I?|Sponge|Net|Fork
I follow you on a sunny walk and copy your moves. What am I?|Shadow|Cloud|Kite
I shrink each time you sharpen me. What am I?|Pencil|Marker|Pen
I have a neck and a cap but no head. What am I?|Bottle|Sock|Bowl
I have pages and a spine. You can read me. What am I?|Book|Map|Poster
I bounce, I roll and you can kick me. What am I?|Ball|Block|Frisbee
I repeat what you say but have no mouth. What am I?|Echo|Shadow|Breeze
I have a tongue and laces. You wear me on a foot. What am I?|Sneaker|Sock|Mitten
I have a shell and a yellow middle. You can scramble me. What am I?|Egg|Potato|Apple
I go up every birthday but never come down. What am I?|Your age|A balloon|A candle
I have a handle. I open over your head in the rain. What am I?|Umbrella|Suitcase|Bucket
I have a tail and fly on a string. What am I?|Kite|Plane|Bird
I have many ears but cannot hear. I grow in rows on a farm. What am I?|Corn|Carrots|Beans
I am big and yellow. I take kids to school. What am I?|School bus|Fire truck|Train
I have two blades and two handles. I cut paper. What am I?|Scissors|Ruler|Glue stick`,
  'Play time': `What do you try to throw through a hoop in basketball?|A ball|A puck|A bat
In which game does one player count while the rest hide?|Hide-and-seek|Tag|Hopscotch
What do you use to blow bubbles with soapy water?|A bubble wand|A crayon|A kite
Which toy goes down a string and spins back up?|Yo-yo|Top|Marble
What color do you get by mixing blue and yellow paint?|Green|Purple|Orange
What do you use to build a castle at the beach?|Sand|Leaves|Snow
Which game has a bat and a home plate?|Baseball|Soccer|Tennis
What can you ride back and forth on at a playground?|A swing|A slide|A sandbox
Which instrument do you hit with sticks?|Drum|Flute|Guitar
Which game uses a puck on ice?|Hockey|Bowling|Golf
What do you wear on your feet to glide on ice?|Ice skates|Swim fins|Slippers
What shape is one face of a toy cube?|Square|Circle|Triangle
What do you try to knock down in bowling?|Pins|Hoops|Bats
What color do you get by mixing red and white paint?|Pink|Green|Brown
Which game uses a rope that you jump over as it turns?|Jump rope|Tag|Chess
What do you use to hit the ball in tennis?|A racket|A club|A paddle
What do you fit together to make a jigsaw picture?|Puzzle pieces|Dominoes|Playing cards
Which instrument usually has six strings?|Guitar|Trumpet|Drum
What can you use to draw a hopscotch board on a sidewalk?|Chalk|A feather|A sponge
In which game do players kick a ball into a goal?|Soccer|Baseball|Tennis`
};

export const kidsTrivia=Object.fromEntries(Object.entries(topics).map(([name,rows])=>
  [name,rows.split('\n').map(line=>line.split('|'))]));

export const kidsLabels={
  memory:'Picture memory',scramble:'Word mix-up',hunt:'Odd one out',
  pattern:'Picture pattern',count:'Count the pictures'
};

// Use familiar pictures that differ in shape even without color.
const pictures=rows=>rows.split(' ').map(row=>Array.from(row));
export const kidsPools={
  ...kidsTrivia,
  kidWords:'CAT DOG SUN HAT BUS FOX BUG CAR COW BAT PIG CUP MAP ANT STAR FISH BOAT DUCK LION TREE BALL FROG MILK BOOK CAKE MOON SNOW BIRD'.split(' '),
  kidPairs:pictures('🐱🐰 🍎🍌 🐶🐸 🚗🚲 🐢🐟 🎈🎁 🍕🍪 🐷🐮 ⭐🌙 🌻🌵 🐝🐞 🍓🍍 🐧🐥 🚀🚁 🏀🏆 🦁🐵 🍉🍇 🐘🐭 🐍🐊 🐬🐙 ⚽🎳 🥕🌽 🌈🌞 🐌🐛'),
  kidCount:pictures('🍏🥕 🐱🐶 🐢🐝 🎈🎁 ⭐🌙 🐸🐷 🚗🚀 🐟🐙 🌻🌳 🍕🍩 🍎🍌 🐧🐥 🍪🍓 🐞🐌 🏀🏆 🌈🌂 🥝🍍 🦋🐛 🍇🍉 🐰🐭'),
  kidPatterns:pictures('⭐🌙🌞 🍎🍐🍌 🐸🐥🐰 🚗🚀🚲 🐢🐙🐟 🍕🍩🍪 🐶🐱🐭 🌻🌳🌵 ⚽🏀🏆 🎈🎁🎂 🍉🍓🍍 😺🐻🐸 🐧🐘🐵 🌈🌂⭐ 🐝🐞🦋 🌽🥕🍅')
};

// Keep the puzzle in the prompt so every screen, including an older open
// tab, shows the same clue during the five seconds before choices appear.
export function picturePuzzle(r,q,deck,draw){
  const {int,shuffle}=deck;
  if(q.type==='pattern'){
    const icons=shuffle(draw(r,'kidPatterns',deck));
    const repeat=['01','012','001','011'][int(4)];
    const row=Array.from({length:5+int(2)},(_,i)=>icons[repeat[i%repeat.length]]);
    q.text='What comes next?\n'+row.join(' ')+' ?';
    q.options=shuffle(icons);
    q.correct=q.options.indexOf(row[row.length-repeat.length]);
  }else{
    const [target,other]=draw(r,'kidCount',deck);
    const count=2+int(6);
    const row=shuffle(Array(count).fill(target).concat(Array(9-count).fill(other)));
    q.text='How many '+target+' can you find?\n'+row.join(' ');
    const near=shuffle([count-1,count+1,count<5?count+2:count-2]);
    q.options=shuffle([count,...near.slice(0,2)]).map(String);
    q.correct=q.options.indexOf(String(count));
  }
}
