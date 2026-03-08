// admin-script.js

document.addEventListener('DOMContentLoaded', () => {
    
    const tableBody = document.getElementById('tableBody');
    const refreshBtn = document.getElementById('refreshBtn');

    // Format date string beautifully
    const formatDate = (isoString) => {
        const date = new Date(isoString);
        return date.toLocaleDateString() + ' <br><span class="timestamp">' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) + '</span>';
    };

    // Main fetch function
    const fetchRequests = async () => {
        tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem;">Loading data...</td></tr>';
        
        try {
            const response = await fetch('/api/requests');
            const data = await response.json();
            
            renderTable(data);
        } catch (error) {
            console.error('Error fetching requests:', error);
            tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: red;">Failed to load data. Ensure server is running.</td></tr>';
        }
    };

    // Render table rows
    const renderTable = (requests) => {
        if (!requests || requests.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7">
                        <div class="empty-state">
                            <i class="fa-solid fa-inbox"></i>
                            <h3>No requests found</h3>
                            <p>When customers submit the contact form, they will appear right here.</p>
                        </div>
                    </td>
                </tr>`;
            return;
        }

        tableBody.innerHTML = ''; // Clear previous

        requests.forEach(req => {
            const tr = document.createElement('tr');
            
            // Generate notification links if status is NOT pending
            const isPending = req.status === 'pending';
            const btnState = isPending ? '' : 'disabled';
            
            let notificationLinksHTML = '';
            
            if (!isPending) {
                const isAccepted = req.status === 'accepted';
                const statusMessage = isAccepted ? 
                    `Hello ${req.name},%0D%0A%0D%0AYour request for ${req.service.replace('-', ' ')} with Samtech Electrical has been ACCEPTED!%0D%0AWe will arrive at your location (${req.location}) shortly.%0D%0A%0D%0ARegards,%0D%0ASamtech Electrical Services` 
                    : 
                    `Hello ${req.name},%0D%0A%0D%0AUnfortunately, we are unable to fulfill your request for ${req.service.replace('-', ' ')} at this moment.%0D%0A%0D%0ARegards,%0D%0ASamtech Electrical Services`;

                // Quick draft buttons
                notificationLinksHTML = `
                    <div style="margin-top:0.5rem; display:flex; gap:0.5rem; flex-direction:column;">
                        <span style="font-size:0.75rem; color:var(--text-muted);">Notify Customer:</span>
                        <div style="display:flex; gap:0.5rem;">
                            <a href="mailto:${req.email}?subject=Samtech Electrical - Request ${req.status.toUpperCase()}&body=${statusMessage}" class="btn-icon" style="background-color:#64748b; font-size:0.8rem; padding:0.3rem 0.5rem" title="Send Email">
                                <i class="fa-solid fa-envelope"></i>
                            </a>
                            <a href="https://wa.me/${req.phone.replace(/[^0-9]/g, '')}?text=${statusMessage}" target="_blank" class="btn-icon" style="background-color:#25D366; font-size:0.8rem; padding:0.3rem 0.5rem" title="Send WhatsApp">
                                <i class="fa-brands fa-whatsapp"></i>
                            </a>
                        </div>
                    </div>
                `;
            }

            tr.innerHTML = `
                <td>${formatDate(req.date)}</td>
                <td>
                    <strong>${req.name}</strong><br>
                    <a href="mailto:${req.email || ''}" style="color: var(--text-muted); font-size: 0.85rem; display:block; margin-bottom:2px;">
                        <i class="fa-regular fa-envelope"></i> ${req.email || 'N/A'}
                    </a>
                    <a href="tel:${req.phone}" style="color: var(--accent-color); font-size: 0.85rem; display:block;">
                        <i class="fa-solid fa-phone"></i> ${req.phone}
                    </a>
                </td>
                <td>${req.location || '<span class="timestamp">N/A</span>'}</td>
                <td style="text-transform: capitalize;">${req.service.replace('-', ' ')}</td>
                <td style="max-width: 250px; overflow: hidden; text-overflow: ellipsis; font-size:0.85rem;">
                    ${req.message || '<span class="timestamp">No message</span>'}
                </td>
                <td>
                    <span class="status-badge status-${req.status}">
                        ${req.status}
                    </span>
                </td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon btn-accept" title="Accept Request" 
                            onclick="updateStatus('${req.id}', 'accepted')" ${btnState}>
                            <i class="fa-solid fa-check"></i>
                        </button>
                        <button class="btn-icon btn-reject" title="Reject Request" 
                            onclick="updateStatus('${req.id}', 'rejected')" ${btnState}>
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                    ${notificationLinksHTML}
                </td>
            `;
            tableBody.appendChild(tr);
        });
    };

    // Expose updateStatus to the global scope for the onclick handlers
    window.updateStatus = async (id, status) => {
        if(!confirm(`Are you sure you want to mark this request as ${status.toUpperCase()}?`)) return;

        try {
            const response = await fetch(`/api/requests/${id}/status`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });

            if (response.ok) {
                // Refresh data to show updated state
                fetchRequests();
            } else {
                alert('Failed to update status.');
            }
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Network error while updating status.');
        }
    };

    // Init
    fetchRequests();

    // Bind refresh button
    refreshBtn.addEventListener('click', () => {
        refreshBtn.querySelector('i').classList.add('fa-spin');
        fetchRequests().finally(() => {
            setTimeout(() => refreshBtn.querySelector('i').classList.remove('fa-spin'), 500);
        });
    });

});
