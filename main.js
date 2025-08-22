// Variables to store data for download
let lastContacts = '';
let lastLocation = '';

// Show contact button only if API available
if ("contacts" in navigator && "select" in navigator.contacts) {
  document.getElementById("contact-btn").hidden = false;
}

document.getElementById("contact-btn").onclick = async function() {
  try {
    const contacts = await navigator.contacts.select(
      ['name', 'tel', 'email'],
      { multiple: true }
    );
    if (contacts && contacts.length > 0) {
      let html = "<table><tr><th>Name</th><th>Phone</th><th>Email</th></tr>";
      lastContacts = contacts.map(c => {
        const name = c.name ? c.name.join(', ') : '—';
        const tel = c.tel ? c.tel.join(', ') : '—';
        const email = c.email ? c.email.join(', ') : '—';
        html += `<tr><td>${name}</td><td>${tel.replace(/, /g, '<br>')}</td><td>${email.replace(/, /g, '<br>')}</td></tr>`;
        return `Name: ${name}\nPhone: ${tel}\nEmail: ${email}`;
      }).join('\n\n');
      html += "</table>";
      document.getElementById("result").innerHTML = html;
    } else {
      document.getElementById("result").innerText = "No contacts selected.";
      lastContacts = '';
    }
  } catch (err) {
    document.getElementById("result").innerText = "Access denied or unsupported: " + err;
    lastContacts = '';
  }
};

document.getElementById("loc-btn").onclick = function() {
  if (!navigator.geolocation) {
    document.getElementById("loc-output").innerText = "Geolocation not supported.";
    lastLocation = '';
    return;
  }
  document.getElementById("loc-output").innerText = "Getting location...";
  navigator.geolocation.getCurrentPosition(
    function(position) {
      const { latitude, longitude } = position.coords;
      lastLocation = `Latitude: ${latitude}, Longitude: ${longitude}`;
      document.getElementById("loc-output").innerText = lastLocation;
    },
    function() {
      document.getElementById("loc-output").innerText =
        "Unable to retrieve your location.";
      lastLocation = '';
    }
  );
};

document.getElementById('save-btn').onclick = function() {
  let output = '';
  if (lastContacts) output += 'Contacts:\n' + lastContacts + '\n\n';
  if (lastLocation) output += 'Location:\n' + lastLocation + '\n';

  if (!output) {
    alert('No data to save yet!');
    return;
  }

  const blob = new Blob([output], {type: 'text/plain'});
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'contacts-location.txt';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url); // Clean up
};
