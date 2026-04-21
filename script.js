let products = JSON.parse(localStorage.getItem('products')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let tempOrderItems = [];

// Funcoes de Produto
document.getElementById('product-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const product = {
        id: Date.now(),
        name: document.getElementById('prod-name').value,
        price: parseFloat(document.getElementById('prod-price').value),
        desc: document.getElementById('prod-desc').value
    };
    products.push(product);
    updateData();
    this.reset();
});

function deleteProduct(id) {
    products = products.filter(p => p.id !== id);
    updateData();
}

// Funcoes de Pedido
function addItemToOrder() {
    const select = document.getElementById('select-product');
    const product = products.find(p => p.id == select.value);
    if (product) {
        tempOrderItems.push(product);
        renderTempItems();
    }
}

function renderTempItems() {
    const preview = document.getElementById('items-preview');
    preview.innerHTML = tempOrderItems.map((item, index) => 
        `<li>${item.name} - R$ ${item.price.toFixed(2)} 
        <button type="button" onclick="removeItemFromTemp(${index})">Remover</button></li>`
    ).join('');
}

function removeItemFromTemp(index) {
    tempOrderItems.splice(index, 1);
    renderTempItems();
}

document.getElementById('order-form').addEventListener('submit', function(e) {
    e.preventDefault();
    if (tempOrderItems.length === 0) {
        alert("Adicione itens ao pedido primeiro.");
        return;
    }

    const order = {
        id: "PED-" + Math.floor(Math.random() * 10000),
        customer: document.getElementById('customer-name').value,
        items: [...tempOrderItems],
        total: tempOrderItems.reduce((sum, item) => sum + item.price, 0),
        status: "Em Preparo",
        date: new Date().toLocaleString()
    };

    orders.push(order);
    tempOrderItems = [];
    updateData();
    this.reset();
    renderTempItems();
});

function updateStatus(orderId, newStatus) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.status = newStatus;
        updateData();
    }
}

// Persistencia e Renderizacao
function updateData() {
    localStorage.setItem('products', JSON.stringify(products));
    localStorage.setItem('orders', JSON.stringify(orders));
    renderAll();
}

function renderAll() {
    // Lista de Produtos
    document.getElementById('product-list').innerHTML = products.map(p => `
        <tr>
            <td>${p.name}</td>
            <td>R$ ${p.price.toFixed(2)}</td>
            <td><button onclick="deleteProduct(${p.id})">Excluir</button></td>
        </tr>
    `).join('');

    // Select de Produtos no Pedido
    document.getElementById('select-product').innerHTML = products.map(p => 
        `<option value="${p.id}">${p.name} (R$ ${p.price})</option>`
    ).join('');

    renderOrders();
}

function renderOrders() {
    const container = document.getElementById('order-list');
    const filter = document.getElementById('filter-status').value;
    
    let filtered = orders;
    if (filter !== 'todos') {
        filtered = orders.filter(o => o.status === filter);
    }

    container.innerHTML = filtered.map(o => `
        <div class="order-box status-${o.status.toLowerCase().replace(' ', '-')}">
            <p><strong>Pedido: ${o.id} - Cliente: ${o.customer}</strong></p>
            <p>Data: ${o.date} | Status: <strong>${o.status}</strong></p>
            <ul>${o.items.map(i => `<li>${i.name}</li>`).join('')}</ul>
            <p class="total-text"><strong>Total: R$ ${o.total.toFixed(2)}</strong></p>
            <button onclick="updateStatus('${o.id}', 'Pronto')">Pronto</button>
            <button onclick="updateStatus('${o.id}', 'Entregue')">Entregue</button>
        </div>
    `).join('');
}

renderAll();