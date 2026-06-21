export type AnswerOption = {
  id: string;
  label: string;
  imageSrc: string;
};

export type Question = {
  id: string;
  question: string;
  correct: AnswerOption;
  wrong: [AnswerOption, AnswerOption];
  answerSentence: string;
  questionAudioSrc: string;
  answerAudioSrc: string;
  videoSrc: string;
  videoAction: string;
};

const image = (id: string) => `/assets/images/${id}.jpg`;
const option = (id: string, label: string = id.replace(/-/g, " ")): AnswerOption => ({
  id,
  label,
  imageSrc: image(id)
});

const allQuestions: Question[] = [
  {
    id: "q01",
    question: "What do we use to clean the floors?",
    correct: option("vacuum"),
    wrong: [option("banana"), option("teddy-bear", "teddy bear")],
    answerSentence: "We use a vacuum to clean the floors.",
    questionAudioSrc: "/assets/audio/q01.mp3",
    answerAudioSrc: "/assets/audio/a01.mp3",
    videoSrc: "/assets/videos/vacuum.mp4",
    videoAction: "a vacuum gently moving forward on a clean floor"
  },
  {
    id: "q02",
    question: "What do we use to sweep the floor?",
    correct: option("broom"),
    wrong: [option("cupcake"), option("toy-car", "toy car")],
    answerSentence: "We use a broom to sweep the floor.",
    questionAudioSrc: "/assets/audio/q02.mp3",
    answerAudioSrc: "/assets/audio/a02.mp3",
    videoSrc: "/assets/videos/broom.mp4",
    videoAction: "a broom sweeping crumbs on the floor"
  },
  {
    id: "q03",
    question: "What do we use to unlock the door?",
    correct: option("key"),
    wrong: [option("spoon"), option("ball")],
    answerSentence: "We use a key to unlock the door.",
    questionAudioSrc: "/assets/audio/q03.mp3",
    answerAudioSrc: "/assets/audio/a03.mp3",
    videoSrc: "/assets/videos/key.mp4",
    videoAction: "a key turning in a door lock"
  },
  {
    id: "q04",
    question: "What do we use to open the door without a key?",
    correct: option("keypad-lock", "keypad lock"),
    wrong: [option("apple"), option("book")],
    answerSentence: "We use a keypad lock to open the door without a key.",
    questionAudioSrc: "/assets/audio/q04.mp3",
    answerAudioSrc: "/assets/audio/a04.mp3",
    videoSrc: "/assets/videos/keypad-lock.mp4",
    videoAction: "a finger pressing numbers on a door keypad lock"
  },
  {
    id: "q05",
    question: "What do we use to cut paper?",
    correct: option("scissors"),
    wrong: [option("shoe"), option("cup")],
    answerSentence: "We use scissors to cut paper.",
    questionAudioSrc: "/assets/audio/q05.mp3",
    answerAudioSrc: "/assets/audio/a05.mp3",
    videoSrc: "/assets/videos/scissors.mp4",
    videoAction: "scissors cutting a piece of paper"
  },
  {
    id: "q06",
    question: "What do we use to build?",
    correct: option("hammer"),
    wrong: [option("pillow"), option("orange")],
    answerSentence: "We use a hammer to build.",
    questionAudioSrc: "/assets/audio/q06.mp3",
    answerAudioSrc: "/assets/audio/a06.mp3",
    videoSrc: "/assets/videos/hammer.mp4",
    videoAction: "a hammer gently tapping a nail into wood"
  },
  {
    id: "q07",
    question: "What do we use to stay dry in the rain?",
    correct: option("umbrella"),
    wrong: [option("cookie"), option("chair")],
    answerSentence: "We use an umbrella to stay dry in the rain.",
    questionAudioSrc: "/assets/audio/q07.mp3",
    answerAudioSrc: "/assets/audio/a07.mp3",
    videoSrc: "/assets/videos/umbrella.mp4",
    videoAction: "an umbrella opening while rain falls in the background"
  },
  {
    id: "q08",
    question: "What do we use to brush our teeth?",
    correct: option("toothbrush"),
    wrong: [option("toy-truck", "toy truck"), option("banana")],
    answerSentence: "We use a toothbrush to brush our teeth.",
    questionAudioSrc: "/assets/audio/q08.mp3",
    answerAudioSrc: "/assets/audio/a08.mp3",
    videoSrc: "/assets/videos/toothbrush.mp4",
    videoAction: "a toothbrush brushing teeth"
  },
  {
    id: "q09",
    question: "What do we use to tell time?",
    correct: option("clock"),
    wrong: [option("fork"), option("stuffed-animal", "stuffed animal")],
    answerSentence: "We use a clock to tell time.",
    questionAudioSrc: "/assets/audio/q09.mp3",
    answerAudioSrc: "/assets/audio/a09.mp3",
    videoSrc: "/assets/videos/clock.mp4",
    videoAction: "clock hands moving to show time passing"
  },
  {
    id: "q10",
    question: "What do we use to see in the dark?",
    correct: option("flashlight"),
    wrong: [option("crayon"), option("sandwich")],
    answerSentence: "We use a flashlight to see in the dark.",
    questionAudioSrc: "/assets/audio/q10.mp3",
    answerAudioSrc: "/assets/audio/a10.mp3",
    videoSrc: "/assets/videos/flashlight.mp4",
    videoAction: "a flashlight turning on and shining in a dark room"
  },
  {
    id: "q11",
    question: "What do we use to drink water?",
    correct: option("cup"),
    wrong: [option("sock"), option("dinosaur-toy", "dinosaur toy")],
    answerSentence: "We use a cup to drink water.",
    questionAudioSrc: "/assets/audio/q11.mp3",
    answerAudioSrc: "/assets/audio/a11.mp3",
    videoSrc: "/assets/videos/cup.mp4",
    videoAction: "water being poured into a cup"
  },
  {
    id: "q12",
    question: "What do we use to eat soup?",
    correct: option("spoon"),
    wrong: [option("ball"), option("hat")],
    answerSentence: "We use a spoon to eat soup.",
    questionAudioSrc: "/assets/audio/q12.mp3",
    answerAudioSrc: "/assets/audio/a12.mp3",
    videoSrc: "/assets/videos/spoon.mp4",
    videoAction: "a spoon scooping soup"
  },
  {
    id: "q13",
    question: "What do we use to write?",
    correct: option("pencil"),
    wrong: [option("toothbrush"), option("shoe")],
    answerSentence: "We use a pencil to write.",
    questionAudioSrc: "/assets/audio/q13.mp3",
    answerAudioSrc: "/assets/audio/a13.mp3",
    videoSrc: "/assets/videos/pencil.mp4",
    videoAction: "a pencil writing on paper"
  },
  {
    id: "q14",
    question: "What do we use to call someone?",
    correct: option("phone"),
    wrong: [option("blanket"), option("apple")],
    answerSentence: "We use a phone to call someone.",
    questionAudioSrc: "/assets/audio/q14.mp3",
    answerAudioSrc: "/assets/audio/a14.mp3",
    videoSrc: "/assets/videos/phone.mp4",
    videoAction: "a phone showing a simple incoming call animation"
  },
  {
    id: "q15",
    question: "What do we use to wash our hands?",
    correct: option("soap"),
    wrong: [option("toy-car", "toy car"), option("cracker")],
    answerSentence: "We use soap to wash our hands.",
    questionAudioSrc: "/assets/audio/q15.mp3",
    answerAudioSrc: "/assets/audio/a15.mp3",
    videoSrc: "/assets/videos/soap.mp4",
    videoAction: "hands washing with soap bubbles"
  },
  {
    id: "q16",
    question: "What do we use to brush our hair?",
    correct: option("comb"),
    wrong: [option("pizza"), option("toy-train", "toy train")],
    answerSentence: "We use a comb to brush our hair.",
    questionAudioSrc: "/assets/audio/q16.mp3",
    answerAudioSrc: "/assets/audio/a16.mp3",
    videoSrc: "/assets/videos/comb.mp4",
    videoAction: "a comb gently brushing hair"
  },
  {
    id: "q17",
    question: "What do we use to dry our hands?",
    correct: option("towel"),
    wrong: [option("blocks"), option("pear")],
    answerSentence: "We use a towel to dry our hands.",
    questionAudioSrc: "/assets/audio/q17.mp3",
    answerAudioSrc: "/assets/audio/a17.mp3",
    videoSrc: "/assets/videos/towel.mp4",
    videoAction: "hands drying with a towel"
  },
  {
    id: "q18",
    question: "What do we wear on our feet?",
    correct: option("shoes"),
    wrong: [option("drum"), option("grapes")],
    answerSentence: "We wear shoes on our feet.",
    questionAudioSrc: "/assets/audio/q18.mp3",
    answerAudioSrc: "/assets/audio/a18.mp3",
    videoSrc: "/assets/videos/shoes.mp4",
    videoAction: "shoes being put on feet"
  },
  {
    id: "q19",
    question: "What do we use to protect our head?",
    correct: option("helmet"),
    wrong: [option("donut"), option("toy-boat", "toy boat")],
    answerSentence: "We use a helmet to protect our head.",
    questionAudioSrc: "/assets/audio/q19.mp3",
    answerAudioSrc: "/assets/audio/a19.mp3",
    videoSrc: "/assets/videos/helmet.mp4",
    videoAction: "a helmet being placed on a head"
  },
  {
    id: "q20",
    question: "What do we use to help us see?",
    correct: option("glasses"),
    wrong: [option("muffin"), option("kite")],
    answerSentence: "We use glasses to help us see.",
    questionAudioSrc: "/assets/audio/q20.mp3",
    answerAudioSrc: "/assets/audio/a20.mp3",
    videoSrc: "/assets/videos/glasses.mp4",
    videoAction: "glasses being put on a face"
  },
  {
    id: "q21",
    question: "What do we use to carry things to school?",
    correct: option("backpack"),
    wrong: [option("carrot"), option("rubber-duck", "rubber duck")],
    answerSentence: "We use a backpack to carry things to school.",
    questionAudioSrc: "/assets/audio/q21.mp3",
    answerAudioSrc: "/assets/audio/a21.mp3",
    videoSrc: "/assets/videos/backpack.mp4",
    videoAction: "a backpack being zipped and carried"
  },
  {
    id: "q22",
    question: "What do we use to change the TV?",
    correct: option("remote-control", "remote control"),
    wrong: [option("watermelon"), option("toy-plane", "toy plane")],
    answerSentence: "We use a remote control to change the TV.",
    questionAudioSrc: "/assets/audio/q22.mp3",
    answerAudioSrc: "/assets/audio/a22.mp3",
    videoSrc: "/assets/videos/remote-control.mp4",
    videoAction: "a finger pressing a remote control button"
  },
  {
    id: "q23",
    question: "What do we use to water plants?",
    correct: option("watering-can", "watering can"),
    wrong: [option("yo-yo", "yo-yo"), option("sandwich-bag", "sandwich bag")],
    answerSentence: "We use a watering can to water plants.",
    questionAudioSrc: "/assets/audio/q23.mp3",
    answerAudioSrc: "/assets/audio/a23.mp3",
    videoSrc: "/assets/videos/watering-can.mp4",
    videoAction: "water pouring from a watering can onto a plant"
  },
  {
    id: "q24",
    question: "What do we use to send a letter?",
    correct: option("envelope"),
    wrong: [option("soccer-ball", "soccer ball"), option("ice-cream", "ice cream")],
    answerSentence: "We use an envelope to send a letter.",
    questionAudioSrc: "/assets/audio/q24.mp3",
    answerAudioSrc: "/assets/audio/a24.mp3",
    videoSrc: "/assets/videos/envelope.mp4",
    videoAction: "a letter sliding into an envelope"
  },
  {
    id: "q25",
    question: "What do we use to carry dirty clothes?",
    correct: option("laundry-basket", "laundry basket"),
    wrong: [option("toy-robot", "toy robot"), option("lemon")],
    answerSentence: "We use a laundry basket to carry dirty clothes.",
    questionAudioSrc: "/assets/audio/q25.mp3",
    answerAudioSrc: "/assets/audio/a25.mp3",
    videoSrc: "/assets/videos/laundry-basket.mp4",
    videoAction: "clothes being placed in a laundry basket"
  },
  {
    id: "q26",
    question: "What do we use to throw away trash?",
    correct: option("trash-can", "trash can"),
    wrong: [option("scarf"), option("toy-airplane", "toy airplane")],
    answerSentence: "We use a trash can to throw away trash.",
    questionAudioSrc: "/assets/audio/q26.mp3",
    answerAudioSrc: "/assets/audio/a26.mp3",
    videoSrc: "/assets/videos/trash-can.mp4",
    videoAction: "paper going into a trash can"
  },
  {
    id: "q27",
    question: "What do we use to cover a boo-boo?",
    correct: option("bandage"),
    wrong: [option("balloon"), option("cereal-bowl", "cereal bowl")],
    answerSentence: "We use a bandage to cover a boo-boo.",
    questionAudioSrc: "/assets/audio/q27.mp3",
    answerAudioSrc: "/assets/audio/a27.mp3",
    videoSrc: "/assets/videos/bandage.mp4",
    videoAction: "a bandage being placed on a small scrape"
  },
  {
    id: "q28",
    question: "What do we use to hold our food?",
    correct: option("plate"),
    wrong: [option("mittens"), option("beach-ball", "beach ball")],
    answerSentence: "We use a plate to hold our food.",
    questionAudioSrc: "/assets/audio/q28.mp3",
    answerAudioSrc: "/assets/audio/a28.mp3",
    videoSrc: "/assets/videos/plate.mp4",
    videoAction: "food being placed on a plate"
  },
  {
    id: "q29",
    question: "What do we use to sleep at night?",
    correct: option("bed"),
    wrong: [option("cucumber"), option("toy-blocks", "toy blocks")],
    answerSentence: "We use a bed to sleep at night.",
    questionAudioSrc: "/assets/audio/q29.mp3",
    answerAudioSrc: "/assets/audio/a29.mp3",
    videoSrc: "/assets/videos/bed.mp4",
    videoAction: "a blanket being pulled up on a bed"
  },
  {
    id: "q30",
    question: "What do we use to wipe our mouth?",
    correct: option("napkin"),
    wrong: [option("toy-dinosaur", "toy dinosaur"), option("headphones")],
    answerSentence: "We use a napkin to wipe our mouth.",
    questionAudioSrc: "/assets/audio/q30.mp3",
    answerAudioSrc: "/assets/audio/a30.mp3",
    videoSrc: "/assets/videos/napkin.mp4",
    videoAction: "a napkin gently wiping a mouth"
  },
  {
    id: "q31",
    question: "What do we use to wash dishes?",
    correct: option("sponge"),
    wrong: [option("toy-giraffe", "toy giraffe"), option("strawberry")],
    answerSentence: "We use a sponge to wash dishes.",
    questionAudioSrc: "/assets/audio/q31.mp3",
    answerAudioSrc: "/assets/audio/a31.mp3",
    videoSrc: "/assets/videos/sponge.mp4",
    videoAction: "a sponge gently washing a dish"
  },
  {
    id: "q32",
    question: "What do we use to dry our hair?",
    correct: option("hair-dryer", "hair dryer"),
    wrong: [option("maraca"), option("pineapple")],
    answerSentence: "We use a hair dryer to dry our hair.",
    questionAudioSrc: "/assets/audio/q32.mp3",
    answerAudioSrc: "/assets/audio/a32.mp3",
    videoSrc: "/assets/videos/hair-dryer.mp4",
    videoAction: "a hair dryer gently blowing air toward hair"
  },
  {
    id: "q33",
    question: "What do we use to pack clothes for a trip?",
    correct: option("suitcase"),
    wrong: [option("tomato"), option("toy-rocket", "toy rocket")],
    answerSentence: "We use a suitcase to pack clothes for a trip.",
    questionAudioSrc: "/assets/audio/q33.mp3",
    answerAudioSrc: "/assets/audio/a33.mp3",
    videoSrc: "/assets/videos/suitcase.mp4",
    videoAction: "clothes being placed into an open suitcase"
  },
  {
    id: "q34",
    question: "What do we use to paint a picture?",
    correct: option("paintbrush"),
    wrong: [option("pretzel"), option("toy-bus", "toy bus")],
    answerSentence: "We use a paintbrush to paint a picture.",
    questionAudioSrc: "/assets/audio/q34.mp3",
    answerAudioSrc: "/assets/audio/a34.mp3",
    videoSrc: "/assets/videos/paintbrush.mp4",
    videoAction: "a paintbrush making a simple stroke of paint on paper"
  },
  {
    id: "q35",
    question: "What do we use to take a bath?",
    correct: option("bathtub"),
    wrong: [option("puzzle"), option("corn")],
    answerSentence: "We use a bathtub to take a bath.",
    questionAudioSrc: "/assets/audio/q35.mp3",
    answerAudioSrc: "/assets/audio/a35.mp3",
    videoSrc: "/assets/videos/bathtub.mp4",
    videoAction: "water gently filling a clean bathtub"
  },
  {
    id: "q36",
    question: "What do we use to get mail?",
    correct: option("mailbox"),
    wrong: [option("tambourine"), option("lime")],
    answerSentence: "We use a mailbox to get mail.",
    questionAudioSrc: "/assets/audio/q36.mp3",
    answerAudioSrc: "/assets/audio/a36.mp3",
    videoSrc: "/assets/videos/mailbox.mp4",
    videoAction: "a letter being placed into a mailbox"
  },
  {
    id: "q37",
    question: "What do we use to check if we have a fever?",
    correct: option("thermometer"),
    wrong: [option("lollipop"), option("toy-helicopter", "toy helicopter")],
    answerSentence: "We use a thermometer to check if we have a fever.",
    questionAudioSrc: "/assets/audio/q37.mp3",
    answerAudioSrc: "/assets/audio/a37.mp3",
    videoSrc: "/assets/videos/thermometer.mp4",
    videoAction: "a thermometer being gently held near a forehead"
  },
  {
    id: "q38",
    question: "What do we use to clean a spill on the floor?",
    correct: option("mop"),
    wrong: [option("marshmallow"), option("toy-elephant", "toy elephant")],
    answerSentence: "We use a mop to clean a spill on the floor.",
    questionAudioSrc: "/assets/audio/q38.mp3",
    answerAudioSrc: "/assets/audio/a38.mp3",
    videoSrc: "/assets/videos/mop.mp4",
    videoAction: "a mop gently cleaning a small spill on the floor"
  },
  {
    id: "q39",
    question: "What do we use to push a baby on a walk?",
    correct: option("stroller"),
    wrong: [option("pancake"), option("toy-fish", "toy fish")],
    answerSentence: "We use a stroller to push a baby on a walk.",
    questionAudioSrc: "/assets/audio/q39.mp3",
    answerAudioSrc: "/assets/audio/a39.mp3",
    videoSrc: "/assets/videos/stroller.mp4",
    videoAction: "a stroller gently rolling forward on a sidewalk"
  },
  {
    id: "q40",
    question: "What do we use to stay safe in the car?",
    correct: option("seat-belt", "seat belt"),
    wrong: [option("popsicle"), option("toy-castle", "toy castle")],
    answerSentence: "We use a seat belt to stay safe in the car.",
    questionAudioSrc: "/assets/audio/q40.mp3",
    answerAudioSrc: "/assets/audio/a40.mp3",
    videoSrc: "/assets/videos/seat-belt.mp4",
    videoAction: "a seat belt being clicked into place"
  },
  {
    id: "q41",
    question: "What do we use to light up a room?",
    correct: option("lamp"),
    wrong: [option("avocado"), option("toy-submarine", "toy submarine")],
    answerSentence: "We use a lamp to light up a room.",
    questionAudioSrc: "/assets/audio/q41.mp3",
    answerAudioSrc: "/assets/audio/a41.mp3",
    videoSrc: "/assets/videos/lamp.mp4",
    videoAction: "a lamp turning on in a cozy room"
  },
  {
    id: "q42",
    question: "What do we use to hold money?",
    correct: option("wallet"),
    wrong: [option("bubble-wand", "bubble wand"), option("bread-roll", "bread roll")],
    answerSentence: "We use a wallet to hold money.",
    questionAudioSrc: "/assets/audio/q42.mp3",
    answerAudioSrc: "/assets/audio/a42.mp3",
    videoSrc: "/assets/videos/wallet.mp4",
    videoAction: "money being placed into a wallet"
  },
  {
    id: "q43",
    question: "What do we use to carry food at the store?",
    correct: option("grocery-cart", "grocery cart"),
    wrong: [option("snow-globe", "snow globe"), option("kiwi")],
    answerSentence: "We use a grocery cart to carry food at the store.",
    questionAudioSrc: "/assets/audio/q43.mp3",
    answerAudioSrc: "/assets/audio/a43.mp3",
    videoSrc: "/assets/videos/grocery-cart.mp4",
    videoAction: "a grocery cart gently rolling with food inside"
  },
  {
    id: "q44",
    question: "What do we use to measure things?",
    correct: option("ruler"),
    wrong: [option("plush-star", "plush star"), option("pickle")],
    answerSentence: "We use a ruler to measure things.",
    questionAudioSrc: "/assets/audio/q44.mp3",
    answerAudioSrc: "/assets/audio/a44.mp3",
    videoSrc: "/assets/videos/ruler.mp4",
    videoAction: "a ruler being placed next to a pencil to measure it"
  },
  {
    id: "q45",
    question: "What do we use to drink from a cup?",
    correct: option("straw"),
    wrong: [option("broccoli"), option("toy-tractor", "toy tractor")],
    answerSentence: "We use a straw to drink from a cup.",
    questionAudioSrc: "/assets/audio/q45.mp3",
    answerAudioSrc: "/assets/audio/a45.mp3",
    videoSrc: "/assets/videos/straw.mp4",
    videoAction: "a straw being placed into a cup"
  }
];

const alligatorDemoQuestionIds = ["q07", "q08", "q12", "q13", "q14", "q15", "q19", "q23", "q05", "q02"];

export const questions: Question[] = alligatorDemoQuestionIds.map((id) => {
  const question = allQuestions.find((item) => item.id === id);
  if (!question) {
    throw new Error(`Missing alligator demo question ${id}`);
  }
  return question;
});

export const fullQuestionCount = allQuestions.length;
