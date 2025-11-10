// Global variables
        let allEmployees = [];
        let departments = new Set();

        // Login Page Logic
        const loginForm = document.getElementById('loginForm');
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');
        const emailError = document.getElementById('emailError');
        const passwordError = document.getElementById('passwordError');
        const successMessage = document.getElementById('successMessage');
        const loginPage = document.getElementById('loginPage');
        const directoryPage = document.getElementById('directoryPage');

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Reset errors
            emailError.classList.remove('show');
            passwordError.classList.remove('show');
            emailInput.classList.remove('error');
            passwordInput.classList.remove('error');
            successMessage.classList.remove('show');

            let isValid = true;

            // Validate email
            const emailValue = emailInput.value.trim();
            if (!emailValue) {
                emailError.textContent = 'Please enter your email address.';
                emailError.classList.add('show');
                emailInput.classList.add('error');
                isValid = false;
            } else if (!emailValue.includes('@') || !emailValue.includes('.')) {
                emailError.textContent = 'Please enter a valid email address.';
                emailError.classList.add('show');
                emailInput.classList.add('error');
                isValid = false;
            }

            // Validate password
            const passwordValue = passwordInput.value;
            if (!passwordValue) {
                passwordError.textContent = 'Please enter your password.';
                passwordError.classList.add('show');
                passwordInput.classList.add('error');
                isValid = false;
            } else if (passwordValue.length < 6) {
                passwordError.textContent = 'Password must be at least 6 characters long.';
                passwordError.classList.add('show');
                passwordInput.classList.add('error');
                isValid = false;
            }

            // If valid, show success and redirect
            if (isValid) {
                successMessage.classList.add('show');
                setTimeout(() => {
                    loginPage.style.display = 'none';
                    directoryPage.classList.add('show');
                    fetchEmployees();
                }, 1500);
            }
        });

        // Directory Page Logic
        const searchInput = document.getElementById('searchInput');
        const departmentFilter = document.getElementById('departmentFilter');
        const employeeGrid = document.getElementById('employeeGrid');
        const loading = document.getElementById('loading');
        const noResults = document.getElementById('noResults');
        const logoutBtn = document.getElementById('logoutBtn');

        // Fetch employees from API
        async function fetchEmployees() {
            try {
                loading.style.display = 'block';
                const response = await fetch('https://dummyjson.com/users');
                const data = await response.json();
                
                allEmployees = data.users;
                
                // Extract unique departments
                allEmployees.forEach(emp => {
                    if (emp.company && emp.company.department) {
                        departments.add(emp.company.department);
                    }
                });

                // Populate department filter
                populateDepartmentFilter();
                
                loading.style.display = 'none';
                displayEmployees(allEmployees);
            } catch (error) {
                loading.textContent = 'Error loading employees. Please try again.';
                console.error('Error fetching employees:', error);
            }
        }

        // Populate department filter dropdown
        function populateDepartmentFilter() {
            const sortedDepartments = Array.from(departments).sort();
            sortedDepartments.forEach(dept => {
                const option = document.createElement('option');
                option.value = dept;
                option.textContent = dept;
                departmentFilter.appendChild(option);
            });
        }

        // Display employee cards
        function displayEmployees(employees) {
            employeeGrid.innerHTML = '';
            
            if (employees.length === 0) {
                noResults.classList.add('show');
                return;
            }
            
            noResults.classList.remove('show');

            employees.forEach(emp => {
                const card = document.createElement('div');
                card.className = 'employee-card';
                
                const fullName = `${emp.firstName} ${emp.lastName}`;
                const department = emp.company?.department || 'N/A';
                const city = emp.address?.city || 'N/A';
                
                card.innerHTML = `
                    <h3>${fullName}</h3>
                    <div class="employee-info">
                        <p><strong>Department:</strong> ${department}</p>
                        <p><strong>Email:</strong> ${emp.email}</p>
                        <p><strong>Location:</strong> ${city}</p>
                    </div>
                    <button class="view-details-btn" onclick="toggleDetails(${emp.id})">
                        View Details
                    </button>
                    <div class="employee-details" id="details-${emp.id}">
                        <p><strong>Phone:</strong> ${emp.phone}</p>
                        <p><strong>Gender:</strong> ${emp.gender}</p>
                        <p><strong>Age:</strong> ${emp.age}</p>
                    </div>
                `;
                
                employeeGrid.appendChild(card);
            });
        }

        // Toggle employee details
        function toggleDetails(id) {
            const detailsDiv = document.getElementById(`details-${id}`);
            const btn = event.target;
            
            if (detailsDiv.classList.contains('show')) {
                detailsDiv.classList.remove('show');
                btn.classList.remove('active');
                btn.textContent = 'View Details';
            } else {
                detailsDiv.classList.add('show');
                btn.classList.add('active');
                btn.textContent = 'Hide Details';
            }
        }

        // Filter employees based on search and department
        function filterEmployees() {
            const searchTerm = searchInput.value.toLowerCase().trim();
            const selectedDept = departmentFilter.value;

            let filtered = allEmployees;

            // Filter by search term
            if (searchTerm) {
                filtered = filtered.filter(emp => {
                    const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
                    return fullName.includes(searchTerm);
                });
            }

            // Filter by department
            if (selectedDept !== 'All') {
                filtered = filtered.filter(emp => {
                    return emp.company?.department === selectedDept;
                });
            }

            displayEmployees(filtered);
        }

        // Event listeners for search and filter
        searchInput.addEventListener('input', filterEmployees);
        departmentFilter.addEventListener('change', filterEmployees);

        // Logout functionality
        logoutBtn.addEventListener('click', () => {
            directoryPage.classList.remove('show');
            loginPage.style.display = 'block';
            loginForm.reset();
            successMessage.classList.remove('show');
        });

        // Make toggleDetails available globally
        window.toggleDetails = toggleDetails;