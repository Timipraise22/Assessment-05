class EmployeePortal {
    constructor() {
        this.employees = this.loadFromStorage();
        this.filteredEmployees = [...this.employees];
        this.currentEditId = null;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.populateDepartmentFilter();
        this.render();
        this.updateStats();
        console.log('Employee Portal initialized with', this.employees.length, 'employees');
    }

    // Local Storage Methods
    loadFromStorage() {
        const stored = localStorage.getItem('employees');
        if (stored) {
            return JSON.parse(stored);
        }
        
        // Default data if no storage
        return [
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
    }

    saveToStorage() {
        localStorage.setItem('employees', JSON.stringify(this.employees));
    }

    // Utility Methods
    generateId() {
        return Math.max(...this.employees.map(emp => emp.id || 0)) + 1;
    }

    getPerformanceBadge(score) {
        if (score >= 75) return { class: 'badge-excellent', text: 'Excellent' };
        if (score >= 50) return { class: 'badge-good', text: 'Good' };
        return { class: 'badge-needs-improvement', text: 'Needs Improvement' };
    }


    formatSalary(salary) {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0
        }).format(salary);
    }

    // Event Listeners
    setupEventListeners() {
        document.getElementById('searchInput').addEventListener('input', () => this.applyFilters());
        document.getElementById('departmentFilter').addEventListener('change', () => this.applyFilters());
        document.getElementById('employeeForm').addEventListener('submit', (e) => this.handleFormSubmit(e));
    }

    // Filtering and Search
    applyFilters() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const departmentFilter = document.getElementById('departmentFilter').value;

        this.filteredEmployees = this.employees.filter(employee => {
            const matchesSearch = employee.name.toLowerCase().includes(searchTerm);
            const matchesDepartment = departmentFilter === 'all' || employee.department === departmentFilter;
            return matchesSearch && matchesDepartment;
        });

        this.render();
    }

    populateDepartmentFilter() {
        const departments = [...new Set(this.employees.map(emp => emp.department))];
        const filter = document.getElementById('departmentFilter');
        
    }

    // Summary
    updateStats() {
        const total = this.employees.length;
        const avgSalary = total > 0 ? this.employees.reduce((sum, emp) => sum + emp.salary, 0) / total : 0;

        document.getElementById('totalEmployees').textContent = total;
        document.getElementById('averageSalary').textContent = this.formatSalary(avgSalary);
    }

// Rendering
    createEmployeeCard(employee) {
        const badge = this.getPerformanceBadge(employee.performanceScore);
        
        return `
            <div class="employee-card">
                <div class="employee-header">
                    <div class="employee-name">${employee.name}</div>
                    <div class="card-actions">
                        <button class="btn btn-secondary" onclick="portal.editEmployee(${employee.id})">Edit</button>
                        <button class="btn btn-danger" onclick="portal.confirmDelete(${employee.id})">Delete</button>
                    </div>
                </div>
                <div class="employee-info">
                    <div class="info-row">
                        <span class="info-label">Department</span>
                        <span class="info-value">${employee.department}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Salary</span>
                        <span class="info-value salary">${this.formatSalary(employee.salary)}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Performance</span>
                        <span class="info-value">
                            <span class="performance-badge ${badge.class}">
                                ${badge.text} (${employee.performanceScore})
                            </span>
                        </span>
                    </div>
                </div>
            </div>
        `;
    }

    render() {
        const grid = document.getElementById('employeeGrid');
        const noResults = document.getElementById('noResults');

        if (this.filteredEmployees.length === 0) {
            grid.innerHTML = '';
            noResults.style.display = 'block';
        } else {
            grid.innerHTML = this.filteredEmployees.map(emp => this.createEmployeeCard(emp)).join('');
            noResults.style.display = 'none';
        }
    }


    addEmployee(employeeData) {
        const newEmployee = {
            ...employeeData,
            id: this.generateId()
        };
        
        this.employees.push(newEmployee);
        this.saveToStorage();
        this.populateDepartmentFilter();
        this.applyFilters();
        this.updateStats();
    }

    editEmployee(id) {
        const employee = this.employees.find(emp => emp.id === id);
        if (!employee) return;

        this.currentEditId = id;
        document.getElementById('modalTitle').textContent = 'Edit Employee';
        document.getElementById('submitBtn').textContent = 'Update Employee';
        
        document.getElementById('employeeName').value = employee.name;
        document.getElementById('employeeDepartment').value = employee.department;
        document.getElementById('employeeSalary').value = employee.salary;
        document.getElementById('employeePerformance').value = employee.performanceScore;
        
        document.getElementById('employeeModal').style.display = 'block';
    }

    updateEmployee(id, employeeData) {
        const index = this.employees.findIndex(emp => emp.id === id);
        if (index === -1) return;

        this.employees[index] = { ...this.employees[index], ...employeeData };
        this.saveToStorage();
        this.populateDepartmentFilter();
        this.applyFilters();
        this.updateStats();
    }

    confirmDelete(id) {
        const employee = this.employees.find(emp => emp.id === id);
        if (!employee) return;

        if (confirm(`Are you sure you want to delete ${employee.name}?`)) {
            this.deleteEmployee(id);
        }
    }

    deleteEmployee(id) {
        this.employees = this.employees.filter(emp => emp.id !== id);
        this.saveToStorage();
        this.populateDepartmentFilter();
        this.applyFilters();
        this.updateStats();
    }

    // Form Validation
    validateForm(formData) {
        const errors = {};

        if (!formData.name.trim()) {
            errors.name = 'Name is required';
        }

        if (!formData.department) {
            errors.department = 'Department is required';
        }

        if (!formData.salary || formData.salary <= 0) {
            errors.salary = 'Salary must be greater than 0';
        }

        if (formData.performanceScore < 0 || formData.performanceScore > 100) {
            errors.performance = 'Performance score must be between 0 and 100';
        }

        return errors;
    }

    displayErrors(errors) {
        ['name', 'department', 'salary', 'performance'].forEach(field => {
            const errorElement = document.getElementById(`${field}Error`);
            errorElement.textContent = errors[field] || '';
        });
    }

    handleFormSubmit(e) {
        e.preventDefault();

        const formData = {
            name: document.getElementById('employeeName').value.trim(),
            department: document.getElementById('employeeDepartment').value,
            salary: parseInt(document.getElementById('employeeSalary').value),
            performanceScore: parseInt(document.getElementById('employeePerformance').value)
        };

        const errors = this.validateForm(formData);
        this.displayErrors(errors);

        if (Object.keys(errors).length === 0) {
            if (this.currentEditId) {
                this.updateEmployee(this.currentEditId, formData);
            } else {
                this.addEmployee(formData);
            }
            this.closeModal();
        }
    }

    closeModal() {
        document.getElementById('employeeModal').style.display = 'none';
        document.getElementById('employeeForm').reset();
        this.displayErrors({});
        this.currentEditId = null;
        document.getElementById('modalTitle').textContent = 'Add New Employee';
        document.getElementById('submitBtn').textContent = 'Add Employee';
    }

    clearStorage() {
        localStorage.removeItem(`employees`);
    }
}

// Global functions for onclick events
function openAddModal() {
document.getElementById('employeeModal').style.display = 'block';
}

function closeModal() {
portal.closeModal();
}

// Initialize the portal
let portal;
document.addEventListener('DOMContentLoaded', function() {
    portal = new EmployeePortal();
});

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('employeeModal');
    if (event.target === modal) {
        closeModal();
    }
}