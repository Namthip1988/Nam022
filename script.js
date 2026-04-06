// Classes for OOP Approach
class Employee {
    constructor(empId, firstName, lastName, baseIncome) {
        this.empId = empId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.baseIncome = parseFloat(baseIncome);
    }

    calculateBonus() {
        return 0;
    }
}

class FullTimeEmployee extends Employee {
    constructor(empId, firstName, lastName, baseIncome) {
        super(empId, firstName, lastName, baseIncome);
        this.type = 'fulltime';
        this.typeName = 'พนักงานประจำ';
    }

    calculateBonus() {
        // รายได้พิเศษจากเงินเดือน * 1.2
        return this.baseIncome * 1.2;
    }
}

class PartTimeEmployee extends Employee {
    constructor(empId, firstName, lastName, baseIncome) {
        super(empId, firstName, lastName, baseIncome);
        this.type = 'parttime';
        this.typeName = 'พาร์ทไทม์';
    }

    calculateBonus() {
        // รายได้พิเศษเป็นเงินค่าจ้างแรงงาน 5 วัน
        return this.baseIncome * 5;
    }
}

// Logic to manage application state
const ApplicationState = {
    employees: [],

    addEmployee(emp) {
        this.employees.push(emp);
    },

    removeEmployee(empId) {
        this.employees = this.employees.filter(e => e.empId !== empId);
    },

    getTotalBonus() {
        return this.employees.reduce((sum, emp) => sum + emp.calculateBonus(), 0);
    }
};

// UI Interactions
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('employeeForm');
    const tableBody = document.getElementById('tableBody');
    const emptyState = document.getElementById('emptyState');
    const totalBonusStr = document.getElementById('totalBonus');
    const employeeTable = document.getElementById('employeeTable');
    
    // Setup initial state
    updateUI();

    // Change label text based on employee type
    const radioInputs = document.querySelectorAll('input[name="empType"]');
    const incomeLabel = document.getElementById('incomeLabel');
    const baseIncomeInput = document.getElementById('baseIncome');

    radioInputs.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if(e.target.value === 'fulltime') {
                incomeLabel.textContent = 'เงินเดือน (บาท)';
                baseIncomeInput.placeholder = 'ระบุจำนวนเงิน';
            } else {
                incomeLabel.textContent = 'ค่าแรงต่อวัน (บาท)';
                baseIncomeInput.placeholder = 'ระบุจำนวนเงิน';
            }
        });
    });

    // Form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const empId = document.getElementById('empId').value;
        const firstName = document.getElementById('firstName').value;
        const lastName = document.getElementById('lastName').value;
        const empType = document.querySelector('input[name="empType"]:checked').value;
        const baseIncome = document.getElementById('baseIncome').value;

        // Validation - prevent duplicate ID
        if(ApplicationState.employees.some(emp => emp.empId === empId)) {
            alert('รหัสพนักงานนี้มีอยู่ในระบบแล้ว กรุณาใช้รหัสอื่น');
            return;
        }

        let newEmp;
        if(empType === 'fulltime') {
            newEmp = new FullTimeEmployee(empId, firstName, lastName, baseIncome);
        } else {
            newEmp = new PartTimeEmployee(empId, firstName, lastName, baseIncome);
        }

        ApplicationState.addEmployee(newEmp);
        
        // Reset form but keep focus on ID
        form.reset();
        document.getElementById('empId').focus();
        
        // Trigger label reset manually
        incomeLabel.textContent = 'เงินเดือน (บาท)';

        updateUI();
    });

    // Delete handling using event delegation
    tableBody.addEventListener('click', (e) => {
        const deleteBtn = e.target.closest('.delete-btn');
        if(deleteBtn) {
            const empId = deleteBtn.dataset.id;
            ApplicationState.removeEmployee(empId);
            updateUI();
        }
    });

    function updateUI() {
        // Update total bonus
        // Format to Thai Baht standard with commas
        const formatOptions = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
        totalBonusStr.textContent = ApplicationState.getTotalBonus().toLocaleString('en-US', formatOptions);

        // Animate the total number
        totalBonusStr.style.transform = 'scale(1.05)';
        setTimeout(() => {
            totalBonusStr.style.transform = 'scale(1)';
        }, 150);

        // Update table
        tableBody.innerHTML = '';
        
        if(ApplicationState.employees.length === 0) {
            emptyState.classList.add('active');
            employeeTable.style.display = 'none';
        } else {
            emptyState.classList.remove('active');
            employeeTable.style.display = 'table';
            
            ApplicationState.employees.forEach(emp => {
                const tr = document.createElement('tr');
                tr.className = 'row-enter';
                
                tr.innerHTML = `
                    <td>${emp.empId}</td>
                    <td>${emp.firstName} ${emp.lastName}</td>
                    <td>
                        <span class="badge ${emp.type}">${emp.typeName}</span>
                    </td>
                    <td class="amount">${emp.baseIncome.toLocaleString('en-US', formatOptions)}</td>
                    <td class="amount bonus-amount">+${emp.calculateBonus().toLocaleString('en-US', formatOptions)}</td>
                    <td>
                        <button class="delete-btn" data-id="${emp.empId}" title="ลบข้อมูล">
                            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" class="css-i6dzq1"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                        </button>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
        }
    }
});
