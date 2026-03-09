let allIssues = [];

// Load data from API
async function loadData() {
  const loader = document.getElementById("loader");
  const cardContainer = document.getElementById("card-container");

  // Ensure loader is visible at start
  loader.style.display = "flex"; 
  
  try {
    const apiUrl = "https://phi-lab-server.vercel.app/api/v1/lab/issues";
    const response = await fetch(apiUrl);
    const data = await response.json();
    
    allIssues = data.data;
    displayCard(allIssues);
  } catch (error) {
    console.error("Error:", error);
    cardContainer.innerHTML = `<p class="text-center text-red-500">Failed to load data.</p>`;
  } finally {
    // FIX: Use inline style instead of classList to ensure it hides
    loader.style.display = "none";
  }
}

// Display cards (Optimized for speed)
function displayCard(issues) {
  const container = document.getElementById("card-container");
  const issueCount = document.getElementById("issue-count");

  const fragment = document.createDocumentFragment();
  issueCount.innerText = `${issues.length} Issues`;

  issues.forEach((issue) => {
    const card = document.createElement("div");
    const borderColor = issue.status === "open" ? "border-green-500" : "border-purple-500";
    const priorityClass = issue.priority === "High" ? "bg-red-200 text-red-500" : "bg-blue-100 text-blue-500";

    card.className = `bg-white rounded-lg shadow-md border-t-4 ${borderColor} overflow-hidden cursor-pointer hover:scale-105 transition-transform`;
    card.onclick = () => showDetails(issue);

    card.innerHTML = `
      <div class="p-4">
        <div class="flex justify-between items-center mb-3">
          <span class="uppercase text-xs font-semibold px-10 py-2 rounded-full ${priorityClass}">
            ${issue.priority}
          </span>
        </div>
        <h3 class="uppercase font-semibold text-gray-800 text-[15px] leading-snug h-12 overflow-hidden">
          ${issue.title}
        </h3>
        <p class="text-gray-500 text-sm mt-2">
          ${issue.description.slice(0, 50)}...
        </p>
        <div class="flex gap-2 mt-3">
          <span class="text-xs px-3 py-1 rounded-full border border-red-300 text-red-500">Bug</span>
          <span class="text-xs px-3 py-1 rounded-full border border-green-300 text-blue-500">Help Wanted</span>
        </div>
      </div>
      <div class="uppercase border-t px-4 py-3 text-xs text-gray-500 bg-gray-50">
        <p>#${issue.id} by ${issue.author}</p>
        <p class="mt-1">${new Date(issue.createdAt).toLocaleDateString()}</p>
      </div>
    `;
    fragment.appendChild(card);
  });

  container.innerHTML = ""; 
  container.appendChild(fragment);
}

// Filter issues
function filterIssues(status) {
  const buttons = document.querySelectorAll(".tab-btn");
  buttons.forEach(btn => btn.classList.remove("btn-primary"));
  
  // Highlight the clicked button
  if (event) event.target.classList.add("btn-primary");

  const filteredIssues = status === "all" 
    ? allIssues 
    : allIssues.filter(issue => issue.status === status);

  displayCard(filteredIssues);
}

// Search issues
document.getElementById("search-btn").addEventListener("click", function () {
  const searchText = document.getElementById("search-input").value.toLowerCase();
  
  const filteredIssues = allIssues.filter(issue => 
    issue.title.toLowerCase().includes(searchText) || 
    issue.description.toLowerCase().includes(searchText)
  );
  
  displayCard(filteredIssues);
});

// Show issue details
function showDetails(issue) {
  const modalContent = document.getElementById("modal-content");
  const isClosed = issue.status !== "open";
  
  modalContent.innerHTML = `
    <h2 class="uppercase text-3xl font-bold text-slate-800 mb-2">${issue.title}</h2>
    <div class="flex items-center gap-2 mb-6">
      <span class="badge ${isClosed ? 'bg-red-500 border-none' : 'badge-success'} font-semibold text-white px-3">
        ${isClosed ? 'Closed' : 'Opened'}
      </span>
      <span class="text-slate-500 ml-2">
        Opened by <span class="uppercase font-medium">${issue.author}</span> on ${new Date(issue.createdAt).toLocaleDateString()}
      </span>
    </div>
    <div class="flex gap-2 mb-6">
      <span class="badge badge-outline border-red-200 text-red-500 bg-red-50 px-3 py-3 uppercase text-xs font-bold">BUG</span>
      <span class="badge badge-outline border-orange-200 text-orange-500 bg-orange-50 px-3 py-3 uppercase text-xs font-bold">HELP WANTED</span>
    </div>
    <div class="text-slate-600 text-lg leading-relaxed mb-8">${issue.description}</div>
    <div class="bg-slate-50 rounded-xl p-6 flex justify-between items-center mb-6">
      <div>
        <p class="text-slate-500 text-sm mb-1">Assignee:</p>
        <p class="uppercase text-slate-800 font-bold text-xl">${issue.author}</p>
      </div>
      <div class="text-right">
        <p class="text-slate-500 text-sm mb-1">Priority:</p>
        <span class="badge bg-red-500 border-none text-white font-bold px-4 py-3 uppercase">${issue.priority}</span>
      </div>
    </div>
    <div class="modal-action">
      <button class="btn btn-primary bg-indigo-600 border-none px-8 text-white hover:bg-indigo-700" onclick="issue_modal.close()">Close</button>
    </div>
  `;
  issue_modal.showModal();
}

loadData();