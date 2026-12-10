const osintTools = [
    {
        id: "spiderfoot",
        name: "SpiderFoot",
        category: "Reconnaissance",
        description: "Automated OSINT information gathering and reconnaissance platform.",
        url: "https://spiderfoot.tools/",
        icon: "fa-spider"
    },
    {
        id: "whatsmyname",
        name: "WhatsMyName",
        category: "Username Enumeration",
        description: "Search for usernames across hundreds of online platforms and social networks.",
        url: "https://whatsmyname.io/",
        icon: "fa-id-badge"
    },
    {
        id: "truecaller",
        name: "Truecaller",
        category: "Caller Identification",
        description: "Lookup publicly available phone-number information and caller identification.",
        url: "https://www.truecaller.com/",
        icon: "fa-phone-volume"
    },
    {
        id: "phonevalidator",
        name: "Phone Validator",
        category: "Phone Examination",
        description: "Phone-number validation and examination of numbering carrier data.",
        url: "https://www.phonevalidator.com/",
        icon: "fa-mobile-screen-button"
    },
    {
        id: "domaindossier",
        name: "Domain Dossier",
        category: "DNS & Domain Intel",
        description: "Comprehensive domain, IP address and DNS information gathering via Central Ops.",
        url: "https://centralops.net/co/DomainDossier.aspx",
        icon: "fa-globe"
    }
];

let investigationsData = [
    { id: 1, ref: "INV-2026-001", title: "Target Domain Recon - Alpha", category: "Domain Intel", status: "In Progress", date: "2026-11-10", desc: "Reconnaissance on target infrastructure and DNS records." },
    { id: 2, ref: "INV-2026-002", title: "Social Footprint Analysis - Beta", category: "Username Enum", status: "Completed", date: "2026-11-05", desc: "Username enumeration across online developer portals." },
    { id: 3, ref: "INV-2026-003", title: "Telephony OSINT Verification", category: "Phone Intelligence", status: "Pending", date: "2026-11-12", desc: "Examine number registration and carrier metadata." }
];

let findingsData = [
    { id: 1, ref: "FND-001", invRef: "INV-2026-001", tool: "Domain Dossier", desc: "Active nameserver pointing to Cloudflare infrastructure.", status: "Confirmed", date: "2026-11-10" },
    { id: 2, ref: "FND-002", invRef: "INV-2026-002", tool: "WhatsMyName", desc: "Matching profile found on GitHub and GitLab under target handle.", status: "Potential Match", date: "2026-11-06" }
];

const STORE = "osintPortalData";
try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved) ({ investigationsData, findingsData } = saved);
} catch {}

function persist() {
    try { localStorage.setItem(STORE, JSON.stringify({ investigationsData, findingsData })); }
    catch (e) { showToast("Could not save in this browser"); }
}

const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const today = () => new Date().toLocaleDateString("en-CA");

let toastTimer;
function showToast(message) {
    const t = document.getElementById("toast");
    t.textContent = message;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2500);
}

function updateStats() {
    const count = s => investigationsData.filter(i => i.status === s).length;
    document.getElementById("stat-total").textContent = investigationsData.length;
    document.getElementById("stat-active").textContent = count("In Progress");
    document.getElementById("stat-completed").textContent = count("Completed");
}

window.addEventListener("hashchange", () => {
    if (document.getElementById("app-container").style.display === "flex") {
        switchScreen(location.hash.slice(1) || "dashboard");
    }
});

document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => {
        const splash = document.getElementById("screen-splash");
        if (splash) {
            splash.style.opacity = "0";
            setTimeout(() => {
                splash.style.display = "none";
                document.getElementById("screen-login").classList.add("active");
            }, 500);
        }
    }, 2000);

    renderTools();
    renderInvestigations();
    renderFindings();
    renderReports();
    updateStats();
});

function handleLogin(event) {
    event.preventDefault();
    const username = document.getElementById("username").value;
    const name = document.getElementById("name").value.trim();
    if (username) {
        document.getElementById("dashboard-user-name").textContent = name;
        showToast("Authentication successful");
        document.getElementById("screen-login").classList.remove("active");
        document.getElementById("app-container").style.display = "flex";
        switchScreen(location.hash.slice(1) || "dashboard");
    }
}

function handleLogout() {
    document.getElementById("app-container").style.display = "none";
    document.getElementById("screen-login").classList.add("active");
    showToast("Session terminated");
}

function switchScreen(screenName) {
    const screens = ["dashboard", "tools", "investigations", "findings", "reports", "settings"];
    if (!screens.includes(screenName)) screenName = "dashboard";
    if (location.hash.slice(1) !== screenName) location.hash = screenName;
    screens.forEach(s => {
        const el = document.getElementById(`screen-${s}`);
        if (el) {
            if (s === screenName) {
                el.classList.add("active");
            } else {
                el.classList.remove("active");
            }
        }
    });

    const navItems = document.querySelectorAll(".bottom-nav .nav-item");
    navItems.forEach(item => {
        item.classList.remove("active");
        if (item.getAttribute("onclick") && item.getAttribute("onclick").includes(screenName)) {
            item.classList.add("active");
        }
    });
}

function openTool(url) {
    window.open(url, "_blank", "noopener,noreferrer");
}

function renderTools() {
    const previewContainer = document.getElementById("dashboard-tools-preview");
    const fullContainer = document.getElementById("tools-full-grid");

    let html = "";
    osintTools.forEach(tool => {
        html += `
            <div class="tool-card">
                <div>
                    <div class="tool-header">
                        <div class="tool-icon">
                            <i class="fa-solid ${tool.icon}"></i>
                        </div>
                        <div class="tool-info">
                            <h3>${tool.name}</h3>
                            <span class="tool-category">${tool.category}</span>
                        </div>
                    </div>
                    <p class="tool-desc">${tool.description}</p>
                </div>
                <button class="btn btn-sm" onclick="openTool('${tool.url}')">
                    <i class="fa-solid fa-external-link-alt"></i> Open Tool
                </button>
            </div>
        `;
    });

    if (fullContainer) fullContainer.innerHTML = html;
    if (previewContainer) previewContainer.innerHTML = html;
}

function renderInvestigations() {
    const container = document.getElementById("investigations-list");
    if (!container) return;

    let html = "";
    investigationsData.forEach(inv => {
        let badgeClass = "pending";
        if (inv.status === "In Progress") badgeClass = "in-progress";
        else if (inv.status === "Completed") badgeClass = "completed";

        html += `
            <div class="item-card">
                <div class="item-details">
                    <h4>[${esc(inv.ref)}] ${esc(inv.title)}</h4>
                    <p>${esc(inv.desc)}</p>
                    <p class="text-muted" style="margin-top: 4px;">Category: ${esc(inv.category)} | Started: ${inv.date}</p>
                </div>
                <div>
                    <span class="badge ${badgeClass}">${esc(inv.status)}</span>
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
}

function renderFindings() {
    const container = document.getElementById("findings-list");
    if (!container) return;

    let html = "";
    findingsData.forEach(fnd => {
        html += `
            <div class="item-card">
                <div class="item-details">
                    <h4>[${fnd.ref}] Related to ${esc(fnd.invRef)} (${esc(fnd.tool)})</h4>
                    <p>${esc(fnd.desc)}</p>
                    <p class="text-muted" style="margin-top: 4px;">Status: ${esc(fnd.status)} | Discovered: ${fnd.date}</p>
                </div>
                <div>
                    <span class="badge ${fnd.status === "Confirmed" ? "completed" : "pending"}">${esc(fnd.status)}</span>
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
}

function renderReports() {
    const container = document.getElementById("reports-list");
    if (!container) return;

    let html = "";
    investigationsData.forEach(inv => {
        html += `
            <div class="item-card">
                <div class="item-details">
                    <h4>Executive Report: ${esc(inv.title)}</h4>
                    <p>Reference: ${esc(inv.ref)} | Status: ${esc(inv.status)}</p>
                </div>
                <div>
                    <button class="btn btn-sm" onclick="exportReport('${esc(inv.ref)}')">
                        <i class="fa-solid fa-file-pdf"></i> Export PDF
                    </button>
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
}

function openNewInvestigationModal() {
    document.getElementById("case-dialog").showModal();
}

function openNewFindingModal() {
    const form = document.querySelector("#finding-dialog form");
    form.invRef.innerHTML = investigationsData.map(i => `<option>${esc(i.ref)}</option>`).join("");
    form.tool.innerHTML = osintTools.map(t => `<option>${t.name}</option>`).join("");
    document.getElementById("finding-dialog").showModal();
}

function addRecord(event, list, makeRef, message) {
    const data = Object.fromEntries(new FormData(event.target));
    const id = list.length + 1;
    list.push({ id, ref: makeRef(String(id).padStart(3, "0")), date: today(), ...data });
    event.target.reset();
    persist();
    renderInvestigations();
    renderFindings();
    renderReports();
    updateStats();
    showToast(message);
}

function saveCase(event) {
    addRecord(event, investigationsData, n => `INV-${new Date().getFullYear()}-${n}`, "Case created");
}

function saveFinding(event) {
    addRecord(event, findingsData, n => `FND-${n}`, "Finding added");
}

function exportReport(ref) {
    const inv = investigationsData.find(i => i.ref === ref);
    const items = findingsData.filter(f => f.invRef === ref)
        .map(f => `<li><b>${esc(f.ref)}</b> (${esc(f.tool)}, ${esc(f.status)}, ${esc(f.date)}): ${esc(f.desc)}</li>`)
        .join("");
    document.getElementById("print-area").innerHTML = `
        <h1>Executive Report: ${esc(inv.title)}</h1>
        <p>${esc(inv.ref)} | ${esc(inv.category)} | ${esc(inv.status)} | Started ${esc(inv.date)}</p>
        <h2>Summary</h2><p>${esc(inv.desc)}</p>
        <h2>Findings</h2>${items ? `<ul>${items}</ul>` : "<p>No findings recorded.</p>"}`;
    window.print();
}
