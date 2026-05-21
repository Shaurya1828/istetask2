const profileForm = document.getElementById('profileForm');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const ageInput = document.getElementById('age');
const submitBtn = document.getElementById('submitBtn');
const profileList = document.getElementById('profileList');

const passwordModal = document.getElementById('passwordModal');
const gatePasswordInput = document.getElementById('gatePassword');
const cancelGateBtn = document.getElementById('cancelGateBtn');
const confirmGateBtn = document.getElementById('confirmGateBtn');

let profiles = [];
let currentAction = null;
let targetProfileId = null;
let editModeId = null;

window.addEventListener('DOMContentLoaded', () => {
    const savedData = localStorage.getItem('registryProfiles');
    if (savedData) {
        profiles = JSON.parse(savedData);
    }
    renderProfiles();
});

profileForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const profileData = {
        id: editModeId ? editModeId : Date.now().toString(),
        name: nameInput.value,
        email: emailInput.value,
        password: passwordInput.value,
        age: ageInput.value
    };

    if (editModeId) {
        const index = profiles.findIndex(p => p.id === editModeId);
        if (index !== -1) profiles[index] = profileData;
        editModeId = null;
        submitBtn.innerText = "Save Data";
    } else {
        profiles.push(profileData);
    }

    saveToLocalStorage();
    renderProfiles();
    profileForm.reset();
});

function renderProfiles() {
    profileList.innerHTML = '';

    if (profiles.length === 0) {
        profileList.innerHTML = `<p style="color: #777; text-align: center; font-size: 14px; padding: 10px 0;">No profiles registered yet.</p>`;
        return;
    }

    profiles.forEach(profile => {
        const row = document.createElement('div');
        row.className = 'profile-item';
        
        row.innerHTML = `
            <div class="profile-info">
                <p><strong>Name:</strong> ${escapeHtml(profile.name)}</p>
                <p><strong>Email:</strong> ${escapeHtml(profile.email)}</p>
                <p><strong>Age:</strong> ${escapeHtml(profile.age)}</p>
            </div>
            <div class="action-btns">
                <button class="btn-edit" onclick="triggerGate('edit', '${profile.id}')">Edit</button>
                <button class="btn-delete" onclick="triggerGate('delete', '${profile.id}')">Delete</button>
            </div>
        `;
        profileList.appendChild(row);
    });
}

function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function saveToLocalStorage() {
    localStorage.setItem('registryProfiles', JSON.stringify(profiles));
}

function triggerGate(action, id) {
    currentAction = action;
    targetProfileId = id;
    gatePasswordInput.value = '';
    passwordModal.style.display = 'flex';
    gatePasswordInput.focus();
}

cancelGateBtn.addEventListener('click', () => {
    passwordModal.style.display = 'none';
    currentAction = null;
    targetProfileId = null;
});

confirmGateBtn.addEventListener('click', handleAuthorization);
gatePasswordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleAuthorization();
});

function handleAuthorization() {
    const targetProfile = profiles.find(p => p.id === targetProfileId);
    
    if (!targetProfile) return;

    if (gatePasswordInput.value === targetProfile.password) {
        passwordModal.style.display = 'none';

        if (currentAction === 'delete') {
            profiles = profiles.filter(p => p.id !== targetProfileId);
            saveToLocalStorage();
            renderProfiles();
            
            if (editModeId === targetProfileId) {
                profileForm.reset();
                editModeId = null;
                submitBtn.innerText = "Save Data";
            }
        } 
        else if (currentAction === 'edit') {
            nameInput.value = targetProfile.name;
            emailInput.value = targetProfile.email;
            passwordInput.value = targetProfile.password;
            ageInput.value = targetProfile.age;
            
            editModeId = targetProfileId;
            submitBtn.innerText = "Update Data";
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    } else {
        passwordModal.style.display = 'none';
        alert("Incorrect Password. Access Denied.");
    }

    currentAction = null;
    targetProfileId = null;
}