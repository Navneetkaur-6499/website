const $ = (selector) => document.querySelector(selector);
const sosModal = $('#sosModal'), aidModal = $('#aidModal');
let currentLocation = null;

function toast(message) { const box = $('#toast'); box.textContent = message; box.classList.add('show'); clearTimeout(window.toastTimer); window.toastTimer = setTimeout(() => box.classList.remove('show'), 3400); }
function setModal(modal, open) { modal.classList.toggle('open', open); modal.setAttribute('aria-hidden', String(!open)); }

function formatLocation(position) {
  currentLocation = { lat: position.coords.latitude, lng: position.coords.longitude };
  $('#latitude').textContent = currentLocation.lat.toFixed(5);
  $('#longitude').textContent = currentLocation.lng.toFixed(5);
  $('#locationStatus').textContent = 'Location detected';
  $('#locationBadge').textContent = 'Ready';
  $('#shareLocation').disabled = false;
  toast('Location detected and ready to share.');
}
function detectLocation() {
  if (!navigator.geolocation) { toast('Location is not supported by this browser.'); return; }
  $('#locationStatus').textContent = 'Detecting location…';
  navigator.geolocation.getCurrentPosition(formatLocation, () => { $('#locationStatus').textContent = 'Location permission was not granted'; toast('Please allow location access and try again.'); }, { enableHighAccuracy: true, timeout: 10000 });
}

function getContacts() { try { return JSON.parse(localStorage.getItem('resqnowContacts')) || []; } catch { return []; } }
function saveContacts(contacts) { localStorage.setItem('resqnowContacts', JSON.stringify(contacts)); }
function renderContacts() {
  const contacts = getContacts(), list = $('#contactList'); $('#contactCount').textContent = `${contacts.length} saved`;
  list.innerHTML = contacts.length ? contacts.map((c, index) => `<article class="contact-item"><span class="contact-avatar">${c.name.trim()[0].toUpperCase()}</span><div><strong>${escapeHtml(c.name)}</strong><small>${escapeHtml(c.phone)}</small></div><button class="delete-contact" data-index="${index}" aria-label="Delete ${escapeHtml(c.name)}">×</button></article>`).join('') : '<div class="empty-contacts">No contacts saved yet. Add someone you trust below.</div>';
}
function escapeHtml(value) { const el = document.createElement('div'); el.textContent = value; return el.innerHTML; }

const aid = {
  bleeding: ['Severe bleeding', 'Keep yourself safe and call emergency services.', ['Apply firm, direct pressure with a clean cloth or dressing.', 'Keep pressure on the wound. Do not remove deeply embedded objects.', 'If blood soaks through, add more cloth on top. Keep the person warm and still.']],
  burn: ['Burns', 'For serious, large, chemical, or electrical burns, seek urgent medical help.', ['Cool the burn under clean, cool running water for 20 minutes.', 'Remove nearby jewellery or clothing only if it is not stuck to the skin.', 'Loosely cover with a clean non-fluffy cloth. Do not use ice, creams, or pop blisters.']],
  unconscious: ['Unconscious person', 'Call emergency services immediately if they do not respond.', ['Check for danger, then gently ask if they are okay.', 'Open their airway and check for normal breathing.', 'If breathing, place them on their side. If not breathing normally, start CPR if trained and follow emergency dispatcher instructions.']],
  emergency: ['Emergency guide', 'These steps help you respond clearly while waiting for help.', ['Check the area is safe before approaching.', 'Call emergency services and state your location, what happened, and the number of people involved.', 'Stay calm, follow the dispatcher’s instructions, and do not leave the person alone if it is safe.']]
};

$('#sosButton').addEventListener('click', () => setModal(sosModal, true));
$('#confirmSos').addEventListener('click', () => { setModal(sosModal, false); detectLocation(); const contacts = getContacts(); setTimeout(() => toast(contacts.length ? `SOS alert prepared for ${contacts.length} saved contact${contacts.length > 1 ? 's' : ''}.` : 'SOS activated. Add contacts to prepare an alert for them.'), 650); });
$('#detectLocation').addEventListener('click', detectLocation);
$('#shareLocation').addEventListener('click', async () => { if (!currentLocation) return; const url = `https://maps.google.com/?q=${currentLocation.lat},${currentLocation.lng}`; const message = `My current emergency location: ${url}`; try { if (navigator.share) await navigator.share({ title: 'My emergency location', text: message, url }); else { await navigator.clipboard.writeText(message); toast('Location link copied to your clipboard.'); } } catch (error) { if (error.name !== 'AbortError') toast('Could not share location.'); } });
$('#findHospitals').addEventListener('click', () => { if (currentLocation) window.open(`https://www.google.com/maps/search/hospitals/@${currentLocation.lat},${currentLocation.lng},14z`, '_blank'); else { toast('Detect your location first to find hospitals nearby.'); detectLocation(); } });
$('#contactForm').addEventListener('submit', (event) => { event.preventDefault(); const name = $('#contactName').value.trim(), phone = $('#contactPhone').value.trim(); if (!name || !phone) return; const contacts = getContacts(); contacts.push({ name, phone }); saveContacts(contacts); event.target.reset(); renderContacts(); toast(`${name} was saved as an emergency contact.`); });
$('#contactList').addEventListener('click', (event) => { const button = event.target.closest('.delete-contact'); if (!button) return; const contacts = getContacts(); contacts.splice(Number(button.dataset.index), 1); saveContacts(contacts); renderContacts(); toast('Emergency contact removed.'); });
document.addEventListener('click', (event) => { const aidButton = event.target.closest('[data-aid]'); if (aidButton) { const [title, intro, steps] = aid[aidButton.dataset.aid]; $('#aidContent').innerHTML = `<span class="modal-icon">🩺</span><p class="eyebrow">FIRST-AID GUIDE</p><h2>${title}</h2><p>${intro}</p><ul>${steps.map(step => `<li>${step}</li>`).join('')}</ul><p class="card-foot">This is general information, not a substitute for professional medical care.</p>`; setModal(aidModal, true); } if (event.target.matches('.close-modal, .close-action') || event.target.classList.contains('modal-backdrop')) setModal(event.target.closest('.modal-backdrop') || sosModal, false); });
$('.theme-toggle').addEventListener('click', () => { document.body.classList.toggle('light'); localStorage.setItem('resqnowTheme', document.body.classList.contains('light') ? 'light' : 'dark'); });
$('.menu-toggle').addEventListener('click', () => { const nav = $('.main-nav'), open = nav.classList.toggle('open'); $('.menu-toggle').setAttribute('aria-expanded', String(open)); });
$('.main-nav').addEventListener('click', () => $('.main-nav').classList.remove('open'));
if (localStorage.getItem('resqnowTheme') === 'light') document.body.classList.add('light');
renderContacts();
