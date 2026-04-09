console.log("Spotify Clone Starting...");

let currentSong = new Audio();
let songs = [];
let currFolder = "";

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds)) return "00:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}


// LOAD SONGS FROM JSON
async function getSongs(folder){

    currFolder = folder

    let response = await fetch(`songs/${folder}/info.json`)
    let data = await response.json()

    songs = data.songs

    let songUL = document.querySelector(".songlist ul")
    songUL.innerHTML = ""

    for(const song of songs){

        songUL.innerHTML += `
        <li>
            <img class="invert" src="img/music.svg">
            <div class="info">
                <div>${song}</div>
            </div>
            <div class="playnow">
                <span>Play</span>
                <img src="img/play.svg" width="20">
            </div>
        </li>`
    }

    Array.from(songUL.getElementsByTagName("li")).forEach(e=>{
        e.addEventListener("click",()=>{
            playMusic(e.querySelector(".info").firstElementChild.innerHTML)
        })
    })

    return songs
}



function playMusic(track,pause=false){

    currentSong.src = `songs/${currFolder}/` + track

    if(!pause){
        currentSong.play()
        document.querySelector("#play").src="img/pause.svg"
    }

    document.querySelector(".songinfo").innerHTML = track
    document.querySelector(".songtime").innerHTML="00:00 / 00:00"
}



async function displayAlbums(){

    let albums = ["lofi","nd","reels"]

    let cardContainer = document.querySelector(".cardContainer")

    for(let folder of albums){

        let res = await fetch(`songs/${folder}/info.json`)
        let data = await res.json()

        cardContainer.innerHTML += `
        <div data-folder="${folder}" class="card">

        <div class="play">
        <img src="img/play.svg">
        </div>

        <img src="songs/${folder}/cover.jpg">

        <h2>${data.title}</h2>
        <p>${data.discription}</p>

        </div>`
    }


    Array.from(document.querySelectorAll(".card")).forEach(card=>{

        card.addEventListener("click",async item=>{

            songs = await getSongs(item.currentTarget.dataset.folder)

            playMusic(songs[0])

        })

    })
}



async function main(){

    await displayAlbums()

    document.querySelector("#play").addEventListener("click",()=>{

        if(currentSong.paused){
            currentSong.play()
            document.querySelector("#play").src="img/pause.svg"
        }
        else{
            currentSong.pause()
            document.querySelector("#play").src="img/play.svg"
        }

    })


    currentSong.addEventListener("timeupdate",()=>{

        document.querySelector(".songtime").innerHTML =
        `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`

        document.querySelector(".circle").style.left =
        (currentSong.currentTime/currentSong.duration)*100+"%"
    })


    document.querySelector(".seekbar").addEventListener("click",e=>{

        let percent = (e.offsetX / e.target.getBoundingClientRect().width)*100

        document.querySelector(".circle").style.left = percent+"%"

        currentSong.currentTime = (currentSong.duration * percent)/100
    })


    document.querySelector("#next").addEventListener("click",()=>{

        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])

        if(index+1 < songs.length){
            playMusic(songs[index+1])
        }
    })


    document.querySelector("#previous").addEventListener("click",()=>{

        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])

        if(index-1 >=0){
            playMusic(songs[index-1])
        }
    })

}

main()