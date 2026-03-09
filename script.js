// Firebase config - replace with your own config
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const storage = firebase.storage();
const db = firebase.firestore();

async function uploadMusic(){
    const name = document.getElementById("musicName").value.trim();
    const category = document.getElementById("musicCategory").value.trim() || "General";
    const audioFile = document.getElementById("musicFile").files[0];
    const imageFile = document.getElementById("musicImage").files[0];

    if(!name || !audioFile){ alert("Provide song name and audio file."); return; }

    try {
        // Upload audio
        const audioRef = storage.ref('songs/'+audioFile.name);
        await audioRef.put(audioFile);
        const audioURL = await audioRef.getDownloadURL();

        let imgURL = null;
        if(imageFile){
            const imgRef = storage.ref('thumbnails/'+imageFile.name);
            await imgRef.put(imageFile);
            imgURL = await imgRef.getDownloadURL();
        }

        // Save metadata
        await db.collection('songs').add({
            name, category, audioURL, imgURL, createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        alert("Song uploaded successfully!");
        document.getElementById("musicName").value="";
        document.getElementById("musicCategory").value="";
        document.getElementById("musicFile").value="";
        document.getElementById("musicImage").value="";

        fetchSongs();
    } catch(err){
        console.error(err);
        alert("Upload failed!");
    }
}

async function fetchSongs(){
    const container = document.getElementById("musicList");
    container.innerHTML="";
    const snapshot = await db.collection('songs').orderBy('createdAt','desc').get();
    snapshot.forEach(doc=>{
        const song = doc.data();
        const div = document.createElement("div");
        div.className="music-item";
        div.innerHTML=`
            <div class="audio-container">
                ${song.imgURL? `<img src="${song.imgURL}" alt="thumb">` : ''}
                <span>${song.name} (${song.category})</span>
                <audio controls src="${song.audioURL}"></audio>
                <a href="${song.audioURL}" download>Download</a>
            </div>
        `;
        container.appendChild(div);
    });
}

// Search + category filter
document.getElementById("searchInput").addEventListener("input", fetchSongs);
document.getElementById("categorySelect").addEventListener("change", fetchSongs);

// Initial load
fetchSongs();