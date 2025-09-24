let employees = [];
let currentView = 'grid';
let editingIndex = -1;

const defaultEmployees = [
    { id: 1, name: "Johnson Newton", department: "Engineering", salary: 95000, performanceScore: 88 },
    { id: 2, name: "Mike Ajibade", department: "Purchase", salary: 72000, performanceScore: 76 },
    { id: 3, name: "Smith David", department: "Sales", salary: 68000, performanceScore: 92 },
    { id: 4, name: "John Paul", department: "Engineering", salary: 102000, performanceScore: 45 },
    { id: 5, name: "Samuel Pablo", department: "IT", salary: 65000, performanceScore: 82 },
    { id: 6, name: "David Kim", department: "Audit", salary: 78000, performanceScore: 67 },
    { id: 7, name: "Anna Wilson", department: "Purchase", salary: 71000, performanceScore: 89 },
    { id: 8, name: "Chris Brown", department: "Sales", salary: 74000, performanceScore: 58 },
    { id: 9, name: "Amadu Usman", department: "Engineering", salary: 98000, performanceScore: 91 },
    { id: 10, name: "Simi Sola", department: "Audit", salary: 82000, performanceScore: 73 },
    { id: 11, name: "Grace Blessing", department: "IT", salary: 69000, performanceScore: 85 }
];

function initApp() {
    loadEmployees();
    setupEventListeners();
    renderEmployees();
    updateSummary();
}

function loadEmployees() {
    const saved = localStorage.getItem('employees');
    if (saved) {
        employees = JSON.parse(saved);
    } else {
        employees = [...defaultEmployees];
        saveEmployees();
    }
}

function saveEmployees() {
    localStorage.setItem('employees', JSON.stringify(employees));
}

function setupEventListeners() {
    document.getElementById('searchInput').addEventListener('input', renderEmployees);
    document.getElementById('departmentFilter').addEventListener('change', renderEmployees);
    
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelector('.view-btn.active').classList.remove('active');
            e.target.classList.add('active');
            currentView = e.target.dataset.view;
            renderEmployees();
        });
    });

    document.getElementById('employeeForm').addEventListener('submit', handleFormSubmit);
            window.addEventListener('click', (e) => {
                if (e.target === document.getElementById('employeeModal')) {
                    closeModal();
                }
            }); 
}

function getFilteredEmployees() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const department = document.getElementById('departmentFilter').value;

    return employees.filter(employee => {
        const matchesSearch = employee.name.toLowerCase().includes(searchTerm);
        const matchesDepartment = !department || employee.department === department;
        return matchesSearch && matchesDepartment;
    });
}

function renderEmployees() {
    const filteredEmployees = getFilteredEmployees();
    
    if (currentView === 'grid') {
        renderGridView(filteredEmployees);
        document.getElementById('employeesGrid').style.display = 'grid';
        document.getElementById('employeesTable').style.display = 'none';
    } else {
        renderTableView(filteredEmployees);
        document.getElementById('employeesGrid').style.display = 'none';
        document.getElementById('employeesTable').style.display = 'block';
    }
    
    updateSummary();
}

function renderGridView(employeesList) {
    const container = document.getElementById('employeesGrid');
    
    if (employeesList.length === 0) {
        container.innerHTML = `
            <div class="no-employees" style="grid-column: 1 / -1;">
                <h3>No employees found</h3>
                <p>Try adjusting your search criteria or add a new employee.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = employeesList.map((employee, index) => `
        <div class="employee-card">
            <div class="employee-header">
                <div class="employee-avatar">
                    ${employee.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div class="employee-info">
                    <h3>${employee.name}</h3>
                    <div class="department">${employee.department}</div>
                </div>
            </div>
            
            <div class="employee-details">
                <div class="detail-item">
                    <div class="detail-label">Annual Salary</div>
                    <div class="detail-value">${formatCurrency(employee.salary)}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Performance</div>
                    <div class="detail-value">
                        <span class="performance-badge ${getPerformanceClass(employee.performance)}">
                            ${employee.performance}%
                        </span>
                    </div>
                </div>
            </div>
            
            <div class="employee-actions">
                <button class="edit-btn" onclick="editEmployee(${getEmployeeIndex(employee.id)})">
                    Edit
                </button>
                <button class="delete-btn" onclick="deleteEmployee(${getEmployeeIndex(employee.id)})">
                    Delete
                </button>
            </div>
        </div>
    `).join('');
}

function renderTableView(employeesList) {
    const tbody = document.getElementById('tableBody');
    
    if (employeesList.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 40px;">
                    <div style="color: #7f8c8d;">
                        <h3>No employees found</h3>
                        <p>Try adjusting your search criteria or add a new employee.</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = employeesList.map(employee => `
        <tr>
            <td>
                <div style="display: flex; align-items: center;">
                    <div class="employee-avatar" style="width: 35px; height: 35px; font-size: 14px; margin-right: 10px;">
                        ${employee.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    ${employee.name}
                </div>
            </td>
            <td>${employee.department}</td>
            <td>${formatCurrency(employee.salary)}</td>
            <td>
                <span class="performance-badge ${getPerformanceClass(employee.performance)}">
                    ${employee.performance}%
                </span>
            </td>
            <td>
                <div style="display: flex; gap: 8px;">
                    <button class="edit-btn" style="flex: none; padding: 6px 12px; font-size: 14px;" onclick="editEmployee(${getEmployeeIndex(employee.id)})">
                        Edit
                    </button>
                    <button class="delete-btn" style="flex: none; padding: 6px 12px; font-size: 14px;" onclick="deleteEmployee(${getEmployeeIndex(employee.id)})">
                        Delete
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function updateSummary() {
    const filteredEmployees = getFilteredEmployees();
    const total = filteredEmployees.length;
    const avgSalary = total > 0 ? Math.round(filteredEmployees.reduce((sum, emp) => sum + emp.salary, 0) / total) : 0;

    document.getElementById('totalEmployees').textContent = total;
    document.getElementById('averageSalary').textContent = formatCurrency(avgSalary);
}


function formatSalary(salary) {
    return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 0
    }).format(salary);
}

function getPerformanceBadge(score) {
    if (score >= 75) {
        return { class: 'badge-excellent', text: 'Excellent' };
    } else if (score >= 50) {
        return { class: 'badge-good', text: 'Good' };
    } else {
        return { class: 'badge-needs-improvement', text: 'Needs Improvement' };
    }
}
 
function getEmployeeIndex(id) {
    return employees.findIndex(emp => emp.id === id);
}

function generateId() {
    return Math.max(...employees.map(emp => emp.id), 0) + 1;
}

function showAddModal() {
    editingIndex = -1;
    document.getElementById('modalTitle').textContent = 'Add New Employee';
    clearForm();
    document.getElementById('employeeModal').style.display = 'block';
}

function editEmployee(index) {
    editingIndex = index;
    const employee = employees[index];
    document.getElementById('modalTitle').textContent = 'Edit Employee';
    
    document.getElementById('employeeName').value = employee.name;
    document.getElementById('employeeDepartment').value = employee.department;
    document.getElementById('employeeSalary').value = employee.salary;
    document.getElementById('employeePerformance').value = employee.performance;
    
    document.getElementById('employeeModal').style.display = 'block';
}

function deleteEmployee(index) {
    if (confirm(`Are you sure you want to delete ${employees[index].name}? This action cannot be undone.`)) {
        employees.splice(index, 1);
        saveEmployees();
        renderEmployees();
    }
}

function closeModal() {
    document.getElementById('employeeModal').style.display = 'none';
    clearForm();
    clearErrors();
}

function clearForm() {
    document.getElementById('employeeForm').reset();
}

function clearErrors() {
    document.querySelectorAll('.error').forEach(error => error.textContent = '');
}

//Form 
function validateForm() {
    clearErrors();
    let isValid = true;

    const name = document.getElementById('employeeName').value.trim();
    const department = document.getElementById('employeeDepartment').value;
    const salary = parseFloat(document.getElementById('employeeSalary').value);
    const performance = parseFloat(document.getElementById('employeePerformance').value);

    if (!name) {
        document.getElementById('nameError').textContent = 'Name is required';
        isValid = false;
    }

    if (!department) {
        document.getElementById('departmentError').textContent = 'Department is required';
        isValid = false;
    }

    if (!salary || salary <= 0) {
        document.getElementById('salaryError').textContent = 'Salary must be greater than 0';
        isValid = false;
    }

    if (isNaN(performance) || performance < 0 || performance > 100) {
        document.getElementById('performanceError').textContent = 'Performance score must be between 0 and 100';
        isValid = false;
    }

    return isValid;
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    if (!validateForm()) return;

    const employeeData = {
        name: document.getElementById('employeeName').value.trim(),
        department: document.getElementById('employeeDepartment').value,
        salary: parseFloat(document.getElementById('employeeSalary').value),
        performance: parseFloat(document.getElementById('employeePerformance').value)
    };

    if (editingIndex === -1) {
        // Add new employee
        employeeData.id = generateId();
        employees.push(employeeData);
    } else {
        // Edit existing employee
        employeeData.id = employees[editingIndex].id;
        employees[editingIndex] = employeeData;
    }

    saveEmployees();
    renderEmployees();
    closeModal();
}

document.addEventListener('DOMContentLoaded', initApp);
