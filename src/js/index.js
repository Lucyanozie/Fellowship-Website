 const typewriter = document.getElementById("typewriter");

    const text = "Join Us In Prayer";

    let index = 0;

    const typing = setInterval(() => {

        typewriter.textContent += text[index];

        index++;

        if (index === text.length) {
            clearInterval(typing);
        }

    }, 100);

    