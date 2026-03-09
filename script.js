let allIssues = [];

async function loadData() {
  const loader = document.getElementById("loader");
  const cardContainer = document.getElementById("card-container");

  loader.style.display = "flex"; 
  
  try {
    const apiUrl = "https://phi-lab-server.vercel.app/api/v1/lab/issues";
    const response = await fetch(apiUrl);
    const result = await response.json();
    
    allIssues = result.data;
    displayCard(allIssues);
  } catch (error) {
    console.error("Error:", error);
    cardContainer.innerHTML = "<p class='text-center text-red-500'>Failed to load data.</p>";
  } finally {
    loader.style.display = "none";
  }
}

function displayCard(issuesArray) {
  const container = document.getElementById("card-container");
  const countDisplay = document.getElementById("issue-count");

  container.innerHTML = ""; 
  countDisplay.innerText = issuesArray.length + " Issues";

  issuesArray.forEach((singleIssue) => {
    let cardBorderColor = "";
    if (singleIssue.status === "open") {
      cardBorderColor = "border-green-500";
    } else {
      cardBorderColor = "border-purple-500";
    }

    let priorityBadgeColor = "";
    if (singleIssue.priority === "High") {
      priorityBadgeColor = "bg-red-200 text-red-500";
    } else {
      priorityBadgeColor = "bg-blue-100 text-blue-500";
    }

    const cardDiv = document.createElement("div");
    cardDiv.className = "bg-white rounded-lg shadow-md border-t-4 " + cardBorderColor + " overflow-hidden cursor-pointer hover:scale-105 transition-transform";
    
    cardDiv.onclick = function() {
      showDetails(singleIssue);
    };

    const shortDescription = singleIssue.description.slice(0, 50) + "...";
    const formattedDate = new Date(singleIssue.createdAt).toLocaleDateString();

    cardDiv.innerHTML = `
      <div class="p-4">
        <div class="flex justify-between items-center mb-3">
          <span class="uppercase text-xs font-semibold px-10 py-2 rounded-full ${priorityBadgeColor}">
            ${singleIssue.priority}
          </span>
        </div>
        <h3 class="uppercase font-semibold text-gray-800 text-[15px] leading-snug h-12 overflow-hidden">
          ${singleIssue.title}
        </h3>
        <p class="text-gray-500 text-sm mt-2">
          ${shortDescription}
        </p>
        <div class="flex gap-2 mt-3">
          <span class="text-xs px-3 py-1 rounded-full border border-red-300 text-red-500">Bug</span>
          <span class="text-xs px-3 py-1 rounded-full border border-green-300 text-blue-500">Help Wanted</span>
        </div>
      </div>
      <div class="uppercase border-t px-4 py-3 text-xs text-gray-500 bg-gray-50">
        <p>#${singleIssue.id} by ${singleIssue.author}</p>
        <p class="mt-1">${formattedDate}</p>
      </div>
    `;
    
    container.appendChild(cardDiv);
  });
}

function filterIssues(statusName) {
  const allButtons = document.querySelectorAll(".tab-btn");
  allButtons.forEach((btn) => {
    btn.classList.remove("btn-primary");
  });
  
  if (event) {
    event.target.classList.add("btn-primary");
  }

  let filteredResult = [];
  if (statusName === "all") {
    filteredResult = allIssues;
  } else {
    filteredResult = allIssues.filter((item) => {
      return item.status === statusName;
    });
  }

  displayCard(filteredResult);
}

document.getElementById("search-btn").addEventListener("click", function () {
  const searchInputField = document.getElementById("search-input");
  const searchText = searchInputField.value.toLowerCase();
  
  const searchResult = allIssues.filter((item) => {
    const titleMatch = item.title.toLowerCase().includes(searchText);
    const descMatch = item.description.toLowerCase().includes(searchText);
    return titleMatch || descMatch;
  });
  
  displayCard(searchResult);
});

function showDetails(issueInfo) {
  const modalDiv = document.getElementById("modal-content");
  
  let statusLabel = "Opened";
  let statusBadgeClass = "badge-success";
  
  if (issueInfo.status !== "open") {
    statusLabel = "Closed";
    statusBadgeClass = "bg-red-500 border-none";
  }

  const issueDate = new Date(issueInfo.createdAt).toLocaleDateString();
  
  modalDiv.innerHTML = `
    <h2 class="uppercase text-3xl font-bold text-slate-800 mb-2">${issueInfo.title}</h2>
    <div class="flex items-center gap-2 mb-6">
      <span class="badge ${statusBadgeClass} font-semibold text-white px-3">
        ${statusLabel}
      </span>
      <span class="text-slate-500 ml-2">
        Opened by <span class="uppercase font-medium">${issueInfo.author}</span> on ${issueDate}
      </span>
    </div>
    <div class="flex gap-2 mb-6">
      <span class="badge badge-outline border-red-200 text-red-500 bg-red-50 px-3 py-3 uppercase text-xs font-bold">BUG</span>
      <span class="badge badge-outline border-orange-200 text-orange-500 bg-orange-50 px-3 py-3 uppercase text-xs font-bold">HELP WANTED</span>
    </div>
    <div class="text-slate-600 text-lg leading-relaxed mb-8">${issueInfo.description}</div>
    <div class="bg-slate-50 rounded-xl p-6 flex justify-between items-center mb-6">
      <div>
        <p class="text-slate-500 text-sm mb-1">Assignee:</p>
        <p class="uppercase text-slate-800 font-bold text-xl">${issueInfo.author}</p>
      </div>
      <div class="text-right">
        <p class="text-slate-500 text-sm mb-1">Priority:</p>
        <span class="badge bg-red-500 border-none text-white font-bold px-4 py-3 uppercase">${issueInfo.priority}</span>
      </div>
    </div>
    <div class="modal-action">
      <button class="btn btn-primary bg-indigo-600 border-none px-8 text-white hover:bg-indigo-700" onclick="issue_modal.close()">Close</button>
    </div>
  `;
  
  issue_modal.showModal();
}

loadData();