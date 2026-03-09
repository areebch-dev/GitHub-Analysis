
    (function () {
      "use strict";
     
      
      window.loadGitHub = async function () {
        const username = document.getElementById('username').value.trim();
        if (!username) {
          showToast('Please enter a GitHub username', 'error');
          return;
        }


        function showToast(message, type = 'error', duration = 3000) {
          const container = document.getElementById('toast-container');

          const toast = document.createElement('div');
          toast.className = `
    px-5 py-3 rounded-lg shadow-lg text-white font-medium flex items-center gap-2
    ${type === 'error' ? 'bg-red-600' : 'bg-green-600'}
    animate-slide-in
  `;
          toast.innerHTML = `<i class="fa-solid ${type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}"></i> ${message}`;

          container.appendChild(toast);

          setTimeout(() => {
            toast.classList.add('opacity-0', 'transition-opacity', 'duration-500');
            setTimeout(() => container.removeChild(toast), 500);
          }, duration);
        }

        document.getElementById('profile').innerHTML = `<div class="glass-panel p-8 text-center opacity-70 text-white"><i class="fa-solid fa-spinner fa-spin mr-2"></i> Loading profile...</div>`;
        document.getElementById('stats').innerHTML = '';
        document.getElementById('repos').innerHTML = '';

        try {


          const [userRes, reposRes] = await Promise.all([
            fetch(`https://api.github.com/users/${username}`),
            fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`)
          ]);



          if (!userRes.ok) throw new Error(`User ${username} not found (${userRes.status})`);
          const user = await userRes.json();
          const repos = await reposRes.json();

          renderProfile(user);
          renderStats(user);
          renderRepos(repos);
        } catch (err) {
          document.getElementById('profile').innerHTML = `<div class="glass-panel p-8 text-center text-red-600 dark:text-red-400 border border-red-200"><i class="fa-solid fa-circle-exclamation mr-2"></i> Error: ${err.message}</div>`;
          console.error(err);
        }
      };

      function renderProfile(user) {
        const container = document.getElementById('profile');
        container.innerHTML = `
          <div class="glass-panel p-6 rounded-3xl flex flex-col md:flex-row gap-6 items-center md:items-start">
            <img src="${user.avatar_url}" alt="${user.login}" class="w-28 h-28 rounded-full avatar-ring object-cover">
            <div class="flex-1 text-center md:text-left">
              <h2 class="text-3xl font-bold flex flex-wrap items-center justify-center md:justify-start gap-3 text-white">
                ${user.name || user.login}
                <span class="text-base font-normal bg-blue-900/50 text-blue-200  px-4 py-1 rounded-full">${user.type}</span>
              </h2>
              <p class="mt-2 text-lg opacity-80 max-w-2xl text-white">${user.bio || 'No bio provided'}</p>
             
             
            </div>
          </div>
        `;
      }

      function renderStats(user) {
        document.getElementById('stats').innerHTML = `
          <div class="glass-panel p-6 rounded-2xl text-center">
            <div class="stat-value">${user.public_repos}</div>
            <p class="uppercase tracking-wider text-sm font-medium opacity-70 mt-3 text-white ">repositories</p>
          </div>
          <div class="glass-panel p-6 rounded-2xl text-center  ">
            <div class="stat-value">${user.followers}</div>
            <p class="uppercase tracking-wider text-sm font-medium opacity-70 text-white mt-3 ">followers</p>
          </div>
          <div class="glass-panel p-6 rounded-2xl text-center">
            <div class="stat-value">${user.following}</div>
            <p class="uppercase tracking-wider text-sm font-medium opacity-70 text-white mt-3">following</p>
          </div>
        `;
      }

      function renderRepos(repos) {
        const sorted = repos
          .filter(r => !r.fork)                
          .sort((a, b) => b.stargazers_count - a.stargazers_count)
          .slice(0, 6);

        const container = document.getElementById('repos');
        if (!sorted.length) {
          container.innerHTML = `<div class="col-span-full glass-panel p-8 text-center text-white">No repositories found.</div>`;
          return;
        }

        container.innerHTML = sorted.map(repo => `
          <div class="glass-panel p-5 rounded-2xl repo-card flex flex-col">
            <h3 class="font-bold text-xl flex items-start gap-2">
              <i class="fa-regular fa-bookmark text-blue-400 text-sm mt-1"></i>
              <a href="${repo.html_url}" target="_blank" class="hover:text-blue-600 dark:hover:text-blue-400 truncate text-white">${repo.name}</a>
            </h3>
            <p class="text-sm opacity-70 mt-2 line-clamp-2 flex-1 text-white">${repo.description || '📄 No description'}</p>
            <div class="flex justify-between items-center mt-5 pt-2 border-t border-white/20 dark:border-gray-700/50">
              <span class="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                <i class="fa-solid fa-star"></i> ${repo.stargazers_count}
              </span>
            </div>
          </div>
        `).join('');
      }


    })();