const { createApp } = Vue;
const { createRouter, createWebHashHistory } = VueRouter;

//HOME
const Home = {
  template: `
    <main class="container my-5 text-center">
        <h1 class="display-4 fw-bold" style="color: #4F3A65;">Benvenuto su Bulmaverse</h1>
        <p class="lead">Il sito per gli amanti di Bulma CSS.</p>
    </main>`
};

//BULMA VS CSS
const BulmaVsCss = {
  template: `
    <main class="container my-5">
        <h1 class="text-center mb-5">Bulma vs CSS</h1>
        <div class="row">
            <div class="col-md-6">
                <h3>CSS Nativo</h3>
                <p>Richiede di scrivere tutte le regole a mano. Controllo totale ma lento.</p>
            </div>
            <div class="col-md-6">
                <h3>Bulma</h3>
                <p>Framework basato su Flexbox. Classi pronte all'uso come <code>.button</code>.</p>
            </div>
        </div>
    </main>`
};

//FORUM
const Forum = {
  template: `
    <main class="container my-5">
        <h1 class="mb-4 fw-bold">Forum di Discussione</h1>
        
        <div v-if="loading" class="alert alert-info">Caricamento discussioni dal database...</div>
        
        <div v-else class="list-group">
            <div v-for="post in discussions" :key="post.id" class="list-group-item mb-3 shadow-sm border-0">
                <div class="d-flex w-100 justify-content-between">
                    <h5 class="mb-1 text-primary">{{ post.title }}</h5>
                    <small class="text-muted">{{ post.date }}</small>
                </div>
                <p class="mb-1">Autore: <strong>{{ post.author }}</strong></p>
                <small>Risposte: {{ post.replies }} | Visualizzazioni: {{ post.views }}</small>
            </div>
        </div>
    </main>`,
  data() { 
      return { 
          discussions: [], 
          loading: true 
      }; 
  },
  mounted() {
      // Chiama il file PHP per prendere i post veri
      fetch('api/get_discussions.php')
        .then(res => res.json())
        .then(data => { 
            this.discussions = data; 
            this.loading = false; 
        })
        .catch(err => console.error(err));
  }
};

// 4. LOGIN
const Login = {
  template: `
    <div class="login-wrapper d-flex align-items-center justify-content-center" style="min-height: 60vh">
        <div class="card p-4 shadow" style="width: 100%; max-width: 400px;">
            <h2 class="text-center mb-4">Login</h2>
            <form @submit.prevent="handleLogin">
                <div class="mb-3">
                    <input type="email" class="form-control" placeholder="Email" v-model="email" required>
                </div>
                <div class="mb-3">
                    <input type="password" class="form-control" placeholder="Password" v-model="password" required>
                </div>
                <button type="submit" class="btn btn-primary w-100">Accedi</button>
            </form>
        </div>
    </div>`,
  data() { return { email: '', password: '' }; },
  methods: {
    handleLogin() {
        const fd = new FormData();
        fd.append('email', this.email);
        fd.append('password', this.password);
        
        fetch('api/login.php', { method: 'POST', body: fd })
            .then(res => res.json())
            .then(data => {
                if(data.success) {
                    // Salva se è admin o user
                    localStorage.setItem('userRole', data.role);
                    alert('Login riuscito! Ruolo: ' + data.role);
                    this.$router.push('/forum');
                } else {
                    alert('Errore: ' + data.message);
                }
            })
            .catch(err => alert("Errore di connessione."));
    }
  }
};

// 5. PANNELLO ADMIN
const AdminPanel = {
  template: `
    <main class="container my-5">
        <h1 class="mb-4">Pannello Amministrazione</h1>
        <div class="alert alert-success">Benvenuto Admin. Ecco i dati dal Database.</div>
        
        <div class="table-responsive">
            <table class="table table-striped table-hover align-middle">
                <thead class="table-dark">
                    <tr><th>ID</th><th>Username</th><th>Email</th><th>Ruolo</th></tr>
                </thead>
                <tbody>
                    <tr v-for="u in users" :key="u.id">
                        <td>{{ u.id }}</td>
                        <td>{{ u.username }}</td>
                        <td>{{ u.email }}</td>
                        <td>
                            <span :class="u.role === 'admin' ? 'badge bg-danger' : 'badge bg-primary'">
                                {{ u.role }}
                            </span>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </main>`,
  data() { return { users: [] }; },
  mounted() {
      //prende gli utenti
      fetch('api/get_users.php')
        .then(res => {
            if(res.ok) return res.json();
            throw new Error("Non autorizzato");
        })
        .then(data => this.users = data)
        .catch(() => {
            alert("Accesso Negato. Devi essere Admin.");
            this.$router.push('/login');
        });
  }
};

// 6. CONFIGURAZIONE ROTTE
const routes = [
  { path: '/', component: Home },
  { path: '/bulma-vs-css', component: BulmaVsCss },
  { path: '/forum', component: Forum },
  { path: '/login', component: Login },
  { path: '/admin', component: AdminPanel }
];

const router = createRouter({ history: createWebHashHistory(), routes });

//blocca chi prova ad andare su /admin senza permesso
router.beforeEach((to, from, next) => {
    if (to.path === '/admin') {
        const role = localStorage.getItem('userRole');
        if (role === 'admin') {
            next();
        } else {
            alert("Area riservata agli amministratori.");
            next('/login');
        }
    } else {
        next();
    }
});

const app = createApp({});
// Componenti helper
app.component('comparison-section', { template: '<div><slot></slot></div>' });
app.component('comparison-column', { template: '<div><slot></slot></div>' });
app.component('code-block', { template: '<div></div>' });

app.use(router);
app.mount('#app');