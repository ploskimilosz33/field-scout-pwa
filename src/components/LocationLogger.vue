<template>
  <div class="logger">
    <section class="controls">
      <button @click="getLocation" :disabled="loading">
        {{ loading ? "Pobieranie GPS..." : "Pobierz Lokalizację" }}
      </button>

      <div v-if="coords" class="coords-box">
        <p>Szerokość: {{ coords.latitude.toFixed(4) }}</p>
        <p>Długość: {{ coords.longitude.toFixed(4) }}</p>
      </div>

      <textarea
        v-model="note"
        placeholder="Opisz co widzisz w terenie..."
        rows="4"
      ></textarea>

      <button @click="saveNote" class="btn-save" :disabled="!note || !coords">
        Zapisz obserwację
      </button>
    </section>

    <section class="history">
      <h3>Twoje obserwacje:</h3>

      <ul>
        <li v-for="item in logs" :key="item.id">
          <strong>{{ item.time }}</strong><br />
          <small>{{ item.lat }}, {{ item.lng }}</small>
          <p>{{ item.content }}</p>

         
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"

// NOWE: biblioteka idb umożliwia prostszą obsługę IndexedDB
import { openDB } from "idb"

const coords = ref(null)
const loading = ref(false)
const note = ref("")

// ZMIANA: wcześniej dane były pobierane z localStorage.
// Teraz lista startuje pusta, a dane są ładowane z IndexedDB.
const logs = ref([])

// NOWE: zmienna przechowująca połączenie z bazą IndexedDB
let db = null

// NOWE: inicjalizacja bazy IndexedDB
const initDB = async () => {
  db = await openDB("field-scout-db", 1, {
    upgrade(database) {
      if (!database.objectStoreNames.contains("logs")) {
        database.createObjectStore("logs", {
          keyPath: "id",
          autoIncrement: true
        })
      }
    }
  })
}

// NOWE: odczyt zapisanych obserwacji z IndexedDB
const loadLogs = async () => {
  const allLogs = await db.getAll("logs")
  logs.value = allLogs.reverse()
}

// NOWE: po uruchomieniu komponentu otwieramy IndexedDB i pobieramy dane
onMounted(async () => {
  await initDB()
  await loadLogs()
})

const getLocation = () => {
  loading.value = true

  if (!navigator.geolocation) {
    alert("Geolokalizacja nie jest wspierana!")
    loading.value = false
    return
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      coords.value = position.coords
      loading.value = false
    },
    (err) => {
      alert("Błąd GPS: " + err.message)
      loading.value = false
    }
  )
}

const saveNote = async () => {
  if (!note.value || !coords.value) return

  const newLog = {
    time: new Date().toLocaleTimeString(),
    lat: coords.value.latitude,
    lng: coords.value.longitude,
    content: note.value,

    // NOWE: oznacza wpis jako zapisany w trybie offline
    pending: !navigator.onLine
  }

  // NOWE: Optimistic UI — wpis pojawia się od razu na ekranie
  logs.value.unshift({
    id: Date.now(),
    ...newLog
  })

  // ZMIANA: zapis do IndexedDB zamiast localStorage
  await db.add("logs", newLog)

  note.value = ""

  // NOWE: ponowne wczytanie danych z IndexedDB
  await loadLogs()
}
</script>

<style scoped>
.logger {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.controls {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  background: white;
  padding: 1rem;
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

button {
  padding: 12px;
  background: var(--p-color);
  border: none;
  color: white;
  border-radius: 4px;
  font-weight: bold;
  cursor: pointer;
}

button:disabled {
  background: #ccc;
}

textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 10px;
  border: 1px solid #ddd;
}

.coords-box {
  font-family: monospace;
  font-size: 0.9rem;
  background: #eee;
  padding: 5px;
  text-align: center;
}

.history ul {
  list-style: none;
  padding: 0;
}

.history li {
  background: white;
  margin-bottom: 0.5rem;
  padding: 10px;
  border-left: 4px solid var(--p-color);
  font-size: 0.9rem;
}

.pending {
  color: orange;
  font-weight: bold;
}

.saved {
  color: green;
  font-weight: bold;
}
</style>