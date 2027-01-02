/* A different case study stamp on the homepage every day. Each of the 25 gets its turn, then the round starts again.
   The day changes at midnight where the visitor is. Every claim here comes from the case study it links to.
   New case study: add a line with its folder name (also its picture's name in assets/stamps), a statement and a question. */
(function () {
    var STAMPS = [
        ["sony", "Sony sold 46% fewer TVs, and started making money on them.", "How did less earn more?"],
        ["hm", "H&M vanished from China’s shopping sites within a day, over a statement six months old.", "What should it have said?"],
        ["dropbox", "Over 600 million people signed up to Dropbox. About 15 million paid.", "Where should the next dollar go?"],
        ["storrowed", "Trucks in trouble on one Boston road in one month: 34, or 3. Both counts are honest.", "Which one should AI believe?"],
        ["ryanair", "Ryanair announced a £98 fare. Its rivals cut to £95 before the first flight.", "Could half price survive?"],
        ["meta", "Mark Zuckerberg owned about 14% of the company and held 58% of its votes.", "Who could tell him no?"],
        ["nano-ganesh", "The farmer asked about risk. The salesman answered with savings.", "What would earn a yes?"],
        ["blackberry", "Apple promised offices secure email by June 2008. BlackBerry kept improving what it had.", "When should it have started again?"],
        ["bts", "One band was valued at 56 trillion won. Counted once, it was about 0.07% of the economy.", "What should a government pay for?"],
        ["silver-bird", "Two sets of auditors and an audit committee. RM149 million of sales nobody could verify.", "What counts as proof?"],
        ["decathlon", "India offered Decathlon full ownership, if its shops sold only its own brands.", "Was it a good deal?"],
        ["hisense", "Hisense sells above the average price in China, and well below it in Europe.", "What is a name worth?"],
        ["caesars", "A casino with a brand new floor had lost four in ten of its visits.", "Who should redesign the work?"],
        ["huawei", "About 80% of the devices Huawei shipped in 2011 did not carry its name.", "Was 2012 the time to change that?"],
        ["webtoon", "WEBTOON had readers around the world. It made money only in Korea.", "Where should the next won go?"],
        ["avalanche", "A ski company must decide how much to make before it knows if it will snow.", "What is a forecast worth?"],
        ["medfirstindia", "An online medical shop closed with its analytics running and hardly anybody reading them.", "Would the data have saved it?"],
        ["flip-factory", "The gym was nearly full, and barely profitable.", "Is it time to open a second one?"],
        ["neeuro", "A headband reads your brain signals and turns them into training games.", "Is it the headband, or the game?"],
        ["zisco", "A steel mill turned itself around, with about two-thirds of its capacity in one product.", "What had to change first?"],
        ["boat", "boAt sold more earphones in India than anyone. Over 80% went through other people’s websites.", "Is that growth earned or rented?"],
        ["nipo", "A small paint maker looked for ideas in food packaging and a baby blanket.", "When do you stop looking?"],
        ["mabe", "Mabe had learned how to enter Latin America. Then it went to Russia.", "What is experience worth?"],
        ["ravens-sun", "One truck, one driver, and the driver already had a full-time job.", "What runs out first?"],
        ["myrasa", "An invented grocer put smart technology in five stores, and got five new problems.", "Is technology the problem?"]
    ];
    var card = document.querySelector(".hk-stamp");
    if (!card) return;
    var now = new Date(), day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
    var s = STAMPS[(day + STAMPS.length - 20) % STAMPS.length];
    card.href = "case-studies/" + s[0] + "/";
    card.querySelector("img").src = "assets/stamps/" + s[0] + ".webp";
    card.querySelector(".hk-line").textContent = s[1];
    card.querySelector(".hk-ask").textContent = s[2];
})();
