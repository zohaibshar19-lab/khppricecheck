/* =========================================================
   PRICECHECK - COMPLETE SCRIPT.JS
========================================================= */

"use strict";

/* =========================================================
   SUPABASE CONFIGURATION
========================================================= */

const SUPABASE_URL =
    "https://lmvowydmtwkllnrsvydo.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_uI7swWTrPNRxp4wOQRGQ9w_3QhMOZKL";

let supabaseClient = null;
let currentUser = null;
let currentProfile = null;


/* =========================================================
   APPLICATION STATE
========================================================= */

let currentPage = "homePage";
let searchTimeout = null;


/* =========================================================
   DEMO PRODUCTS
   Used only if the products table does not exist yet.
========================================================= */

const fallbackProducts = [

    {
        id: "demo-1",
        name: "Cooking Oil",
        brand: "Dalda",
        quantity: "1 Liter",
        category: "Groceries",
        price: 560,
        shop_name: "Example General Store",
        city: "Sukkur",
        address: "Main Market",
        reported_at: new Date().toISOString()
    },

    {
        id: "demo-2",
        name: "Milk",
        brand: "Olper's",
        quantity: "1 Liter",
        category: "Groceries",
        price: 300,
        shop_name: "City Mart",
        city: "Sukkur",
        address: "Main Road",
        reported_at: new Date().toISOString()
    },

    {
        id: "demo-3",
        name: "Surf Excel",
        brand: "Surf Excel",
        quantity: "1 kg",
        category: "Groceries",
        price: 620,
        shop_name: "Al Madina Store",
        city: "Sukkur",
        address: "Station Road",
        reported_at: new Date().toISOString()
    },

    {
        id: "demo-4",
        name: "iPhone 15",
        brand: "Apple",
        quantity: "128 GB",
        category: "Electronics",
        price: 185000,
        shop_name: "Mobile World",
        city: "Sukkur",
        address: "Mobile Market",
        reported_at: new Date().toISOString()
    },

    {
        id: "demo-5",
        name: "T-Shirt",
        brand: "Local",
        quantity: "Medium",
        category: "Clothing",
        price: 1200,
        shop_name: "Fashion Store",
        city: "Sukkur",
        address: "Clock Tower Market",
        reported_at: new Date().toISOString()
    }

];


/* =========================================================
   INITIALIZATION
========================================================= */

document.addEventListener("DOMContentLoaded", initializeApp);


async function initializeApp() {

    console.log("========================================");
    console.log("INITIALIZING PRICECHECK");
    console.log("========================================");

    try {

        initializeSupabase();

        setupNavigation();

        setupAuthForms();

        setupPriceReportForm();

        setupIncorrectReportForm();

        setupYear();

        setupDefaultDate();

        await checkCurrentSession();

        showHome();

        console.log("PriceCheck initialized successfully.");

    } catch (error) {

        console.error(
            "Application initialization error:",
            error
        );

    }

}


/* =========================================================
   SUPABASE
========================================================= */

function initializeSupabase() {

    if (
        typeof window.supabase === "undefined" ||
        typeof window.supabase.createClient !== "function"
    ) {

        console.error(
            "Supabase library was not loaded."
        );

        return;

    }

    supabaseClient =
        window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_KEY
        );

    console.log(
        "Supabase initialized:",
        SUPABASE_URL
    );

}


/* =========================================================
   NAVIGATION
========================================================= */

function setupNavigation() {

    console.log("Setting up navigation...");

    updateNavigationState();

}


function updateNavigationState() {

    const pages = [
        "homePage",
        "productsPage",
        "shopsPage",
        "reportPage",
        "profilePage",
        "myReportsPage"
    ];

    pages.forEach(function(pageId) {

        const page =
            document.getElementById(pageId);

        if (!page) {
            return;
        }

        if (pageId === currentPage) {

            page.classList.add(
                "active-page"
            );

        } else {

            page.classList.remove(
                "active-page"
            );

        }

    });

    updateActiveNav();

}


function updateActiveNav() {

    const navButtons =
        document.querySelectorAll(
            ".desktop-nav .nav-link"
        );

    navButtons.forEach(function(button) {

        button.classList.remove("active");

    });

    const map = {

        homePage: "showHome",
        productsPage: "showProducts",
        shopsPage: "showShops",
        reportPage: "showReportPrice"

    };

    const functionName =
        map[currentPage];

    if (!functionName) {
        return;
    }

    navButtons.forEach(function(button) {

        const onclick =
            button.getAttribute("onclick");

        if (
            onclick &&
            onclick.includes(functionName)
        ) {

            button.classList.add("active");

        }

    });

}


function navigateTo(pageId) {

    const page =
        document.getElementById(pageId);

    if (!page) {

        console.error(
            "Page not found:",
            pageId
        );

        return;

    }

    currentPage = pageId;

    updateNavigationState();

    closeMobileMenu();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* =========================================================
   PAGE FUNCTIONS
========================================================= */

function showHome() {

    navigateTo("homePage");

}


function showProducts() {

    navigateTo("productsPage");

}


function showShops() {

    navigateTo("shopsPage");

    loadShops();

}


function showReportPrice() {

    navigateTo("reportPage");

    updateReportPage();

}


function showProfile() {

    if (!currentUser) {

        showToast(
            "Please login first.",
            "warning"
        );

        openLoginModal();

        return;

    }

    navigateTo("profilePage");

    loadProfilePage();

    closeUserMenu();

}


function showMyReports() {

    if (!currentUser) {

        showToast(
            "Please login first.",
            "warning"
        );

        openLoginModal();

        return;

    }

    navigateTo("myReportsPage");

    loadMyReports();

    closeUserMenu();

}


/* =========================================================
   MOBILE MENU
========================================================= */

function toggleMobileMenu() {

    const mobileNav =
        document.getElementById("mobileNav");

    if (!mobileNav) {
        return;
    }

    mobileNav.classList.toggle("hidden");

}


function closeMobileMenu() {

    const mobileNav =
        document.getElementById("mobileNav");

    if (!mobileNav) {
        return;
    }

    mobileNav.classList.add("hidden");

}


/* =========================================================
   USER MENU
========================================================= */

function toggleUserMenu() {

    const dropdown =
        document.getElementById(
            "userDropdown"
        );

    if (!dropdown) {
        return;
    }

    dropdown.classList.toggle("hidden");

}


function closeUserMenu() {

    const dropdown =
        document.getElementById(
            "userDropdown"
        );

    if (!dropdown) {
        return;
    }

    dropdown.classList.add("hidden");

}


document.addEventListener(
    "click",
    function(event) {

        const userMenu =
            document.getElementById(
                "userMenu"
            );

        const dropdown =
            document.getElementById(
                "userDropdown"
            );

        if (
            userMenu &&
            dropdown &&
            !userMenu.contains(event.target)
        ) {

            dropdown.classList.add("hidden");

        }

    }
);


/* =========================================================
   AUTHENTICATION
========================================================= */

async function checkCurrentSession() {

    if (!supabaseClient) {
        return;
    }

    try {

        const {
            data,
            error
        } =
            await supabaseClient.auth.getSession();

        if (error) {

            console.error(
                "Session error:",
                error
            );

            return;

        }

        currentUser =
            data.session
                ? data.session.user
                : null;

        if (currentUser) {

            await loadCurrentProfile();

        }

        updateAuthUI();

        supabaseClient.auth.onAuthStateChange(
            async function(event, session) {

                console.log(
                    "Auth state:",
                    event
                );

                currentUser =
                    session
                        ? session.user
                        : null;

                if (currentUser) {

                    await loadCurrentProfile();

                } else {

                    currentProfile = null;

                }

                updateAuthUI();

                if (
                    currentPage === "reportPage"
                ) {

                    updateReportPage();

                }

            }
        );

    } catch (error) {

        console.error(
            "checkCurrentSession error:",
            error
        );

    }

}


async function loadCurrentProfile() {

    if (!supabaseClient || !currentUser) {
        return null;
    }

    try {

        const {
            data,
            error
        } =
            await supabaseClient
                .from("profiles")
                .select("*")
                .eq("id", currentUser.id)
                .maybeSingle();

        if (error) {

            console.warn(
                "Could not load profile:",
                error
            );

            currentProfile = null;

            return null;

        }

        currentProfile = data;

        return data;

    } catch (error) {

        console.error(
            "Profile loading error:",
            error
        );

        return null;

    }

}


function updateAuthUI() {

    const loginButton =
        document.getElementById(
            "loginNavButton"
        );

    const signupButton =
        document.getElementById(
            "signupNavButton"
        );

    const userMenu =
        document.getElementById(
            "userMenu"
        );

    const avatar =
        document.getElementById(
            "userAvatar"
        );

    const menuName =
        document.getElementById(
            "menuUserName"
        );

    const menuEmail =
        document.getElementById(
            "menuUserEmail"
        );

    if (currentUser) {

        if (loginButton) {
            loginButton.classList.add("hidden");
        }

        if (signupButton) {
            signupButton.classList.add("hidden");
        }

        if (userMenu) {
            userMenu.classList.remove("hidden");
        }

        const name =
            getCurrentUserName();

        if (avatar) {

            avatar.textContent =
                name
                    ? name.charAt(0).toUpperCase()
                    : "U";

        }

        if (menuName) {

            menuName.textContent =
                name || "User";

        }

        if (menuEmail) {

            menuEmail.textContent =
                currentUser.email || "";

        }

    } else {

        if (loginButton) {
            loginButton.classList.remove("hidden");
        }

        if (signupButton) {
            signupButton.classList.remove("hidden");
        }

        if (userMenu) {
            userMenu.classList.add("hidden");
        }

    }

}


function getCurrentUserName() {

    if (currentProfile) {

        return (
            currentProfile.full_name ||
            currentProfile.name ||
            currentProfile.email ||
            currentUser?.email ||
            "User"
        );

    }

    return (
        currentUser?.user_metadata?.full_name ||
        currentUser?.user_metadata?.name ||
        currentUser?.email ||
        "User"
    );

}


/* =========================================================
   AUTH FORMS
========================================================= */

function setupAuthForms() {

    const loginForm =
        document.getElementById(
            "loginForm"
        );

    const signupForm =
        document.getElementById(
            "signupForm"
        );

    const forgotForm =
        document.getElementById(
            "forgotPasswordForm"
        );

    if (loginForm) {

        loginForm.addEventListener(
            "submit",
            handleLogin
        );

    }

    if (signupForm) {

        signupForm.addEventListener(
            "submit",
            handleSignup
        );

    }

    if (forgotForm) {

        forgotForm.addEventListener(
            "submit",
            handleForgotPassword
        );

    }

}


/* =========================================================
   LOGIN
========================================================= */

async function handleLogin(event) {

    event.preventDefault();

    if (!supabaseClient) {

        showToast(
            "Supabase is not initialized.",
            "error"
        );

        return;

    }

    const email =
        document.getElementById(
            "loginEmail"
        )?.value.trim();

    const password =
        document.getElementById(
            "loginPassword"
        )?.value;

    if (!email || !password) {

        showToast(
            "Please enter your email and password.",
            "warning"
        );

        return;

    }

    const submitButton =
        event.target.querySelector(
            'button[type="submit"]'
        );

    setButtonLoading(
        submitButton,
        true,
        "Logging in..."
    );

    try {

        const {
            data,
            error
        } =
            await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

        if (error) {

            console.error(
                "Login error:",
                error
            );

            showToast(
                getAuthErrorMessage(error),
                "error"
            );

            return;

        }

        currentUser =
            data.user;

        await loadCurrentProfile();

        updateAuthUI();

        closeLoginModal();

        showToast(
            "Welcome back!",
            "success"
        );

    } catch (error) {

        console.error(
            "Login exception:",
            error
        );

        showToast(
            "Login failed. Please try again.",
            "error"
        );

    } finally {

        setButtonLoading(
            submitButton,
            false,
            "Login"
        );

    }

}


/* =========================================================
   SIGNUP
========================================================= */

async function handleSignup(event) {

    event.preventDefault();

    if (!supabaseClient) {

        showToast(
            "Supabase is not initialized.",
            "error"
        );

        return;

    }

    const name =
        document.getElementById(
            "signupName"
        )?.value.trim();

    const email =
        document.getElementById(
            "signupEmail"
        )?.value.trim();

    const phone =
        document.getElementById(
            "signupPhone"
        )?.value.trim();

    const city =
        document.getElementById(
            "signupCity"
        )?.value.trim();

    const password =
        document.getElementById(
            "signupPassword"
        )?.value;

    const confirmPassword =
        document.getElementById(
            "signupConfirmPassword"
        )?.value;

    if (
        !name ||
        !email ||
        !phone ||
        !city ||
        !password
    ) {

        showToast(
            "Please complete all fields.",
            "warning"
        );

        return;

    }

    if (password.length < 6) {

        showToast(
            "Password must be at least 6 characters.",
            "warning"
        );

        return;

    }

    if (password !== confirmPassword) {

        showToast(
            "Passwords do not match.",
            "warning"
        );

        return;

    }

    const submitButton =
        event.target.querySelector(
            'button[type="submit"]'
        );

    setButtonLoading(
        submitButton,
        true,
        "Creating..."
    );

    try {

        const {
            data,
            error
        } =
            await supabaseClient.auth.signUp({

                email: email,

                password: password,

                options: {
                    data: {
                        full_name: name,
                        phone: phone,
                        city: city
                    }
                }

            });

        if (error) {

            console.error(
                "Signup error:",
                error
            );

            showToast(
                getAuthErrorMessage(error),
                "error"
            );

            return;

        }

        /*
         * If email confirmation is disabled,
         * Supabase gives us a session immediately.
         */

        if (data.user) {

            try {

                const profileData = {

                    id: data.user.id,

                    full_name: name,

                    name: name,

                    email: email,

                    phone: phone,

                    institute: city

                };

                const {
                    error: profileError
                } =
                    await supabaseClient
                        .from("profiles")
                        .upsert(
                            profileData,
                            {
                                onConflict: "id"
                            }
                        );

                if (profileError) {

                    console.warn(
                        "Profile creation warning:",
                        profileError
                    );

                }

            } catch (profileError) {

                console.warn(
                    "Profile creation exception:",
                    profileError
                );

            }

        }

        if (data.session) {

            currentUser =
                data.session.user;

            await loadCurrentProfile();

            updateAuthUI();

            closeSignupModal();

            showToast(
                "Account created successfully!",
                "success"
            );

        } else {

            closeSignupModal();

            showToast(
                "Account created. Please check your email to confirm your account.",
                "success"
            );

        }

        event.target.reset();

    } catch (error) {

        console.error(
            "Signup exception:",
            error
        );

        showToast(
            "Could not create your account.",
            "error"
        );

    } finally {

        setButtonLoading(
            submitButton,
            false,
            "Create Account"
        );

    }

}


/* =========================================================
   LOGOUT
========================================================= */

async function logoutUser() {

    if (!supabaseClient) {
        return;
    }

    try {

        const {
            error
        } =
            await supabaseClient.auth.signOut();

        if (error) {

            console.error(
                "Logout error:",
                error
            );

            showToast(
                "Could not logout.",
                "error"
            );

            return;

        }

        currentUser = null;
        currentProfile = null;

        closeUserMenu();

        updateAuthUI();

        showHome();

        showToast(
            "You have been logged out.",
            "success"
        );

    } catch (error) {

        console.error(
            "Logout exception:",
            error
        );

    }

}


/* =========================================================
   FORGOT PASSWORD
========================================================= */

async function handleForgotPassword(event) {

    event.preventDefault();

    if (!supabaseClient) {
        return;
    }

    const email =
        document.getElementById(
            "forgotEmail"
        )?.value.trim();

    if (!email) {

        showToast(
            "Enter your email address.",
            "warning"
        );

        return;

    }

    const button =
        event.target.querySelector(
            'button[type="submit"]'
        );

    setButtonLoading(
        button,
        true,
        "Sending..."
    );

    try {

        /*
         * Change this URL if your production
         * website uses another URL.
         */

        const redirectUrl =
            window.location.origin +
            window.location.pathname;

        const {
            error
        } =
            await supabaseClient.auth.resetPasswordForEmail(
                email,
                {
                    redirectTo: redirectUrl
                }
            );

        if (error) {

            console.error(
                "Password reset error:",
                error
            );

            showToast(
                getAuthErrorMessage(error),
                "error"
            );

            return;

        }

        showToast(
            "Password reset link sent. Check your email.",
            "success"
        );

        closeForgotPasswordModal();

        event.target.reset();

    } catch (error) {

        console.error(
            "Password reset exception:",
            error
        );

        showToast(
            "Could not send reset email.",
            "error"
        );

    } finally {

        setButtonLoading(
            button,
            false,
            "Send Reset Link"
        );

    }

}


/* =========================================================
   MODALS
========================================================= */

function openLoginModal() {

    closeAllModals();

    const modal =
        document.getElementById(
            "loginModal"
        );

    if (modal) {

        modal.classList.remove("hidden");

        setTimeout(function() {

            document
                .getElementById("loginEmail")
                ?.focus();

        }, 100);

    }

}


function closeLoginModal() {

    const modal =
        document.getElementById(
            "loginModal"
        );

    if (modal) {

        modal.classList.add("hidden");

    }

}


function openSignupModal() {

    closeAllModals();

    const modal =
        document.getElementById(
            "signupModal"
        );

    if (modal) {

        modal.classList.remove("hidden");

        setTimeout(function() {

            document
                .getElementById("signupName")
                ?.focus();

        }, 100);

    }

}


function closeSignupModal() {

    const modal =
        document.getElementById(
            "signupModal"
        );

    if (modal) {

        modal.classList.add("hidden");

    }

}


function openForgotPasswordModal() {

    closeAllModals();

    const modal =
        document.getElementById(
            "forgotPasswordModal"
        );

    if (modal) {

        modal.classList.remove("hidden");

        const loginEmail =
            document.getElementById(
                "loginEmail"
            )?.value.trim();

        const forgotEmail =
            document.getElementById(
                "forgotEmail"
            );

        if (
            loginEmail &&
            forgotEmail
        ) {

            forgotEmail.value =
                loginEmail;

        }

    }

}


function closeForgotPasswordModal() {

    const modal =
        document.getElementById(
            "forgotPasswordModal"
        );

    if (modal) {

        modal.classList.add("hidden");

    }

}


function closePriceDetailsModal() {

    const modal =
        document.getElementById(
            "priceDetailsModal"
        );

    if (modal) {

        modal.classList.add("hidden");

    }

}


function closeIncorrectReportModal() {

    const modal =
        document.getElementById(
            "reportIncorrectModal"
        );

    if (modal) {

        modal.classList.add("hidden");

    }

}


function closeModalOnOverlay(
    event,
    modalId
) {

    if (
        event.target &&
        event.target.id === modalId
    ) {

        const modal =
            document.getElementById(
                modalId
            );

        if (modal) {

            modal.classList.add("hidden");

        }

    }

}


function closeAllModals() {

    document
        .querySelectorAll(".modal-overlay")
        .forEach(function(modal) {

            modal.classList.add("hidden");

        });

}


/* =========================================================
   SWITCH AUTH MODALS
========================================================= */

function switchToSignup() {

    closeLoginModal();

    openSignupModal();

}


function switchToLogin() {

    closeSignupModal();

    closeForgotPasswordModal();

    openLoginModal();

}


/* =========================================================
   PASSWORD VISIBILITY
========================================================= */

function togglePassword(
    inputId,
    button
) {

    const input =
        document.getElementById(
            inputId
        );

    if (!input) {
        return;
    }

    if (input.type === "password") {

        input.type = "text";

        if (button) {
            button.textContent = "🙈";
        }

    } else {

        input.type = "password";

        if (button) {
            button.textContent = "👁";
        }

    }

}
/* =========================================================
   SEARCH
   Uses price_reports directly
========================================================= */

function setupSearch() {

    const searchForm =
        document.getElementById(
            "searchForm"
        );

    const searchInput =
        document.getElementById(
            "mainSearchInput"
        );

    if (searchForm) {

        searchForm.addEventListener(
            "submit",
            function(event) {

                event.preventDefault();

                const value =
                    searchInput?.value.trim() || "";

                if (!value) {

                    showToast(
                        "Enter something to search.",
                        "warning"
                    );

                    return;
                }

                const productSearch =
                    document.getElementById(
                        "productSearchInput"
                    );

                if (productSearch) {

                    productSearch.value =
                        value;

                }

                showPage(
                    "searchPage"
                );

                performSearch(
                    value
                );

            }
        );

    }


    const productSearchInput =
        document.getElementById(
            "productSearchInput"
        );


    if (productSearchInput) {

        productSearchInput.addEventListener(
            "input",
            debounce(
                function() {

                    performSearch(
                        productSearchInput.value.trim()
                    );

                },
                350
            )
        );

    }


    const categoryFilter =
        document.getElementById(
            "categoryFilter"
        );

    if (categoryFilter) {

        categoryFilter.addEventListener(
            "change",
            function() {

                performSearch(
                    productSearchInput?.value.trim() ||
                    ""
                );

            }
        );

    }

}


/* =========================================================
   PERFORM SEARCH
   Search directly inside price_reports
========================================================= */

async function performSearch(
    searchText = ""
) {

    const results =
        document.getElementById(
            "productsResults"
        );


    if (!results) {

        console.warn(
            "productsResults element not found."
        );

        return;

    }


    if (!supabaseClient) {

        results.innerHTML = `
            <div class="empty-state">

                <div class="empty-icon">
                    ⚠️
                </div>

                <h3>
                    Supabase is not connected
                </h3>

                <p>
                    Please refresh the page and try again.
                </p>

            </div>
        `;

        return;

    }


    results.innerHTML = `
        <div class="empty-state">

            <div class="empty-icon">
                ⏳
            </div>

            <h3>
                Searching...
            </h3>

            <p>
                Checking submitted price reports.
            </p>

        </div>
    `;


    try {

        const category =
            document.getElementById(
                "categoryFilter"
            )?.value || "";


        let query =
            supabaseClient
                .from("price_reports")
                .select("*")
                .order(
                    "created_at",
                    {
                        ascending: false
                    }
                )
                .limit(100);


        /*
         * Search product name,
         * brand, shop name and city.
         */

        if (searchText) {

            const search =
                escapeLikePattern(
                    searchText
                );

            query =
                query.or(
                    `product_name.ilike.%${search}%,brand.ilike.%${search}%,shop_name.ilike.%${search}%,city.ilike.%${search}%`
                );

        }


        /*
         * Category filter
         */

        if (category) {

            query =
                query.eq(
                    "category",
                    category
                );

        }


        const {
            data,
            error
        } =
            await query;


        if (error) {

            console.error(
                "Price search error:",
                error
            );

            throw error;

        }


        const reports =
            data || [];


        /*
         * Store reports globally.
         */

        allPrices =
            reports;


        if (!reports.length) {

            renderEmptyResults(
                results,
                searchText
            );

            return;

        }


        renderPriceReportResults(
            reports,
            results
        );


    } catch (error) {

        console.error(
            "Search error:",
            error
        );


        results.innerHTML = `
            <div class="empty-state">

                <div class="empty-icon">
                    ⚠️
                </div>

                <h3>
                    Could not load prices
                </h3>

                <p>
                    ${
                        escapeHTML(
                            error?.message ||
                            "Please try again in a moment."
                        )
                    }
                </p>

            </div>
        `;

    }

}


/* =========================================================
   ESCAPE SEARCH TEXT
========================================================= */

function escapeLikePattern(
    value
) {

    return String(value)

        .replaceAll(
            "\\",
            "\\\\"
        )

        .replaceAll(
            "%",
            "\\%"
        )

        .replaceAll(
            "_",
            "\\_"
        );

}


/* =========================================================
   RENDER EMPTY SEARCH RESULTS
========================================================= */

function renderEmptyResults(
    container,
    searchText = ""
) {

    if (!container) {
        return;
    }


    const message =
        searchText

            ? `No price reports found for "${escapeHTML(
                searchText
              )}".`

            : "No price reports have been submitted yet.";


    container.innerHTML = `
        <div class="empty-state">

            <div class="empty-icon">
                🔎
            </div>

            <h3>
                No prices found
            </h3>

            <p>
                ${message}
            </p>

            <button
                type="button"
                class="btn btn-primary"
                onclick="showReportPrice()"
            >
                + Report a Price
            </button>

        </div>
    `;

}


/* =========================================================
   RENDER PRICE REPORT RESULTS
========================================================= */

function renderPriceReportResults(
    reports,
    container
) {

    if (!container) {
        return;
    }


    if (
        !reports ||
        reports.length === 0
    ) {

        renderEmptyResults(
            container
        );

        return;

    }


    const html =
        reports
            .map(
                function(report) {

                    const categoryInfo =
                        categories[
                            report.category
                        ] || {};


                    const icon =
                        categoryInfo.icon ||
                        "📦";


                    const categoryName =
                        categoryInfo.name ||
                        report.category ||
                        "Other";


                    const productName =
                        report.product_name ||
                        "Unknown product";


                    const brand =
                        report.brand ||
                        "";


                    const quantity =
                        report.quantity ||
                        "";


                    const shopName =
                        report.shop_name ||
                        "Unknown shop";


                    const city =
                        report.city ||
                        "Location unavailable";


                    const address =
                        report.address ||
                        "";


                    const price =
                        Number(
                            report.price
                        );


                    const reportDate =
                        report.report_date ||
                        report.created_at;


                    const safePrice =
                        Number.isFinite(price)
                            ? formatNumber(price)
                            : "N/A";


                    return `
                        <div
                            class="price-result-card"
                            data-report-id="${escapeHTML(
                                report.id || ""
                            )}"
                        >

                            <div class="price-result-main">

                                <div class="price-result-top">

                                    <div class="result-product-icon">
                                        ${escapeHTML(
                                            icon
                                        )}
                                    </div>


                                    <div>

                                        <h3>
                                            ${escapeHTML(
                                                productName
                                            )}
                                        </h3>


                                        ${
                                            brand
                                                ? `
                                                    <p>
                                                        ${escapeHTML(
                                                            brand
                                                        )}
                                                    </p>
                                                  `
                                                : ""
                                        }


                                        ${
                                            quantity
                                                ? `
                                                    <p>
                                                        ${escapeHTML(
                                                            quantity
                                                        )}
                                                    </p>
                                                  `
                                                : ""
                                        }

                                    </div>

                                </div>


                                <div class="result-shop">

                                    <span>
                                        🏷️
                                        ${escapeHTML(
                                            categoryName
                                        )}
                                    </span>


                                    <span>
                                        🏪
                                        ${escapeHTML(
                                            shopName
                                        )}
                                    </span>


                                    <span>
                                        📍
                                        ${escapeHTML(
                                            city
                                        )}
                                    </span>


                                    <span>
                                        🕒
                                        ${formatDate(
                                            reportDate
                                        )}
                                    </span>

                                </div>


                                ${
                                    address
                                        ? `
                                            <div
                                                style="
                                                    margin-top:8px;
                                                    font-size:0.9rem;
                                                    opacity:0.8;
                                                "
                                            >
                                                📌
                                                ${escapeHTML(
                                                    address
                                                )}
                                            </div>
                                          `
                                        : ""
                                }

                            </div>


                            <div class="result-price">

                                <strong>
                                    Rs. ${safePrice}
                                </strong>


                                ${
                                    quantity
                                        ? `
                                            <span>
                                                ${escapeHTML(
                                                    quantity
                                                )}
                                            </span>
                                          `
                                        : `
                                            <span>
                                                Price reported
                                            </span>
                                          `
                                }


                                <div class="result-actions">

                                    <button
                                        type="button"
                                        class="small-button"
                                        onclick="viewPriceReportDetails('${escapeHTML(
                                            report.id || ""
                                        )}')"
                                    >
                                        View
                                    </button>

                                </div>

                            </div>

                        </div>
                    `;

                }
            )
            .join("");


    container.innerHTML =
        html;

}


/* =========================================================
   VIEW PRICE REPORT DETAILS
========================================================= */

function viewPriceReportDetails(
    reportId
) {

    if (!reportId) {
        return;
    }


    const report =
        allPrices.find(
            function(item) {

                return (
                    item.id === reportId
                );

            }
        );


    if (!report) {

        showToast(
            "Price report could not be found.",
            "error"
        );

        return;

    }


    const categoryInfo =
        categories[
            report.category
        ] || {};


    const icon =
        categoryInfo.icon ||
        "📦";


    const categoryName =
        categoryInfo.name ||
        report.category ||
        "Other";


    const price =
        Number(
            report.price
        );


    const modal =
        document.getElementById(
            "priceDetailsModal"
        );


    const content =
        document.getElementById(
            "priceDetailsContent"
        );


    if (
        !modal ||
        !content
    ) {

        showToast(
            `${report.product_name || "Product"}: Rs. ${
                Number.isFinite(price)
                    ? formatNumber(price)
                    : "N/A"
            }`,
            "success"
        );

        return;

    }


    content.innerHTML = `
        <div class="price-details">

            <div
                style="
                    font-size:48px;
                    text-align:center;
                    margin-bottom:12px;
                "
            >
                ${escapeHTML(
                    icon
                )}
            </div>


            <h2>
                ${escapeHTML(
                    report.product_name ||
                    "Unknown product"
                )}
            </h2>


            ${
                report.brand
                    ? `
                        <p>
                            <strong>
                                Brand:
                            </strong>
                            ${escapeHTML(
                                report.brand
                            )}
                        </p>
                      `
                    : ""
            }


            ${
                report.quantity
                    ? `
                        <p>
                            <strong>
                                Quantity:
                            </strong>
                            ${escapeHTML(
                                report.quantity
                            )}
                        </p>
                      `
                    : ""
            }


            <p>
                <strong>
                    Category:
                </strong>
                ${escapeHTML(
                    categoryName
                )}
            </p>


            <p>
                <strong>
                    Price:
                </strong>

                Rs.
                ${
                    Number.isFinite(price)
                        ? formatNumber(price)
                        : "N/A"
                }
            </p>


            <p>
                <strong>
                    Shop:
                </strong>

                ${escapeHTML(
                    report.shop_name ||
                    "Unknown shop"
                )}
            </p>


            <p>
                <strong>
                    City:
                </strong>

                ${escapeHTML(
                    report.city ||
                    "Unknown"
                )}
            </p>


            ${
                report.address
                    ? `
                        <p>
                            <strong>
                                Address:
                            </strong>

                            ${escapeHTML(
                                report.address
                            )}
                        </p>
                      `
                    : ""
            }


            <p>
                <strong>
                    Reported:
                </strong>

                ${formatDate(
                    report.report_date ||
                    report.created_at
                )}
            </p>


            ${
                report.notes
                    ? `
                        <div
                            style="
                                margin-top:15px;
                                padding:12px;
                                border-radius:10px;
                                background:rgba(0,0,0,0.04);
                            "
                        >
                            <strong>
                                Notes
                            </strong>

                            <p>
                                ${escapeHTML(
                                    report.notes
                                )}
                            </p>
                        </div>
                      `
                    : ""
            }

        </div>
    `;


    openModal(
        "priceDetailsModal"
    );

}


/* =========================================================
   SEARCH FROM HOME
========================================================= */

function handleHomeSearch(
    event
) {

    if (
        event.key === "Enter"
    ) {

        event.preventDefault();

        searchFromHome();

    }

}


function searchFromHome() {

    const input =
        document.getElementById(
            "homeSearchInput"
        );


    if (!input) {
        return;
    }


    const search =
        input.value.trim();


    if (!search) {

        showToast(
            "Enter something to search.",
            "warning"
        );

        input.focus();

        return;

    }


    const productInput =
        document.getElementById(
            "productSearchInput"
        );


    if (productInput) {

        productInput.value =
            search;

    }


    showPage(
        "searchPage"
    );


    performSearch(
        search
    );

}


function handleProductSearch(
    event
) {

    if (
        event.key === "Enter"
    ) {

        event.preventDefault();

        performSearch(
            document.getElementById(
                "productSearchInput"
            )?.value.trim() ||
            ""
        );

    }

}


function searchCategory(
    category
) {

    const productInput =
        document.getElementById(
            "productSearchInput"
        );


    const categorySelect =
        document.getElementById(
            "categoryFilter"
        );


    if (productInput) {

        productInput.value =
            "";

    }


    if (categorySelect) {

        categorySelect.value =
            category || "";

    }


    selectedCategory =
        category || "";


    showPage(
        "searchPage"
    );


    performSearch(
        ""
    );

}


/* =========================================================
   SEARCH PRODUCT
========================================================= */

function searchProduct(
    productName
) {

    if (!productName) {
        return;
    }


    const input =
        document.getElementById(
            "productSearchInput"
        );


    if (input) {

        input.value =
            productName;

    }


    const categoryFilter =
        document.getElementById(
            "categoryFilter"
        );


    if (categoryFilter) {

        categoryFilter.value =
            "";

    }


    selectedCategory =
        "";


    showPage(
        "searchPage"
    );


    performSearch(
        productName
    );

}


/* =========================================================
   PROFILE
========================================================= */

async function loadProfilePage() {

    if (!currentUser) {
        return;
    }

    await loadCurrentProfile();

    const name =
        getCurrentUserName();

    const email =
        currentUser.email ||
        currentProfile?.email ||
        "";

    const phone =
        currentProfile?.phone ||
        currentUser.user_metadata?.phone ||
        "Phone not added";

    const city =
        currentProfile?.institute ||
        currentUser.user_metadata?.city ||
        "City not added";

    const avatar =
        document.getElementById(
            "profileAvatar"
        );

    const profileName =
        document.getElementById(
            "profileName"
        );

    const profileEmail =
        document.getElementById(
            "profileEmail"
        );

    const profilePhone =
        document.getElementById(
            "profilePhone"
        );

    const profileCity =
        document.getElementById(
            "profileCity"
        );

    if (avatar) {

        avatar.textContent =
            name
                ? name.charAt(0).toUpperCase()
                : "U";

    }

    if (profileName) {

        profileName.textContent =
            name;

    }

    if (profileEmail) {

        profileEmail.textContent =
            email;

    }

    if (profilePhone) {

        profilePhone.textContent =
            phone;

    }

    if (profileCity) {

        profileCity.textContent =
            city;

    }

}


/* =========================================================
   INCORRECT PRICE REPORT
========================================================= */

function setupIncorrectReportForm() {

    const form =
        document.getElementById(
            "incorrectReportForm"
        );

    if (!form) {
        return;
    }

    form.addEventListener(
        "submit",
        handleIncorrectReport
    );

}


function openIncorrectReportModal(
    priceId
) {

    if (!currentUser) {

        showToast(
            "Please login to report incorrect information.",
            "warning"
        );

        openLoginModal();

        return;

    }

    const input =
        document.getElementById(
            "incorrectPriceId"
        );

    if (input) {

        input.value =
            priceId;

    }

    const modal =
        document.getElementById(
            "reportIncorrectModal"
        );

    if (modal) {

        modal.classList.remove(
            "hidden"
        );

    }

}


async function handleIncorrectReport(
    event
) {

    event.preventDefault();

    if (!currentUser) {

        showToast(
            "Please login first.",
            "warning"
        );

        return;

    }

    const priceId =
        getValue(
            "incorrectPriceId"
        );

    const reason =
        getValue(
            "incorrectReason"
        );

    const details =
        getValue(
            "incorrectDetails"
        );

    if (!priceId || !reason) {

        showToast(
            "Please select a reason.",
            "warning"
        );

        return;

    }

    try {

        if (!supabaseClient) {
            throw new Error(
                "Supabase is not initialized."
            );
        }

        const report = {

            price_report_id:
                priceId,

            user_id:
                currentUser.id,

            reason:
                reason,

            details:
                details || null

        };

        const {
            error
        } =
            await supabaseClient
                .from("incorrect_price_reports")
                .insert(report);

        if (error) {

            if (
                error.code === "PGRST205"
            ) {

                showToast(
                    "The incorrect_price_reports table has not been created yet.",
                    "error"
                );

                return;

            }

            throw error;

        }

        showToast(
            "Thank you. Your report has been submitted.",
            "success"
        );

        closeIncorrectReportModal();

        event.target.reset();

    } catch (error) {

        console.error(
            "Incorrect report error:",
            error
        );

        showToast(
            error.message ||
            "Could not submit the report.",
            "error"
        );

    }

}


/* =========================================================
   YEAR / DATE
========================================================= */

function setupYear() {

    const year =
        document.getElementById(
            "currentYear"
        );

    if (year) {

        year.textContent =
            new Date().getFullYear();

    }

}


function setupDefaultDate() {

    const dateInput =
        document.getElementById(
            "reportDate"
        );

    if (!dateInput) {
        return;
    }

    if (!dateInput.value) {

        const today =
            new Date();

        const year =
            today.getFullYear();

        const month =
            String(
                today.getMonth() + 1
            ).padStart(
                2,
                "0"
            );

        const day =
            String(
                today.getDate()
            ).padStart(
                2,
                "0"
            );

        dateInput.value =
            `${year}-${month}-${day}`;

    }

}


/* =========================================================
   TOAST
========================================================= */

function showToast(
    message,
    type = "info"
) {

    const container =
        document.getElementById(
            "toastContainer"
        );

    if (!container) {

        console.log(
            `[${type}]`,
            message
        );

        return;

    }

    const toast =
        document.createElement(
            "div"
        );

    toast.className =
        `toast toast-${type}`;

    toast.innerHTML = `

        <div class="toast-message">
            ${escapeHTML(message)}
        </div>

        <button
            type="button"
            class="toast-close"
            aria-label="Close"
        >
            ×
        </button>

    `;

    const closeButton =
        toast.querySelector(
            ".toast-close"
        );

    if (closeButton) {

        closeButton.addEventListener(
            "click",
            function() {

                toast.remove();

            }
        );

    }

    container.appendChild(
        toast
    );

    setTimeout(
        function() {

            if (
                toast &&
                toast.parentNode
            ) {

                toast.remove();

            }

        },
        5000
    );

}


/* =========================================================
   BUTTON LOADING
========================================================= */

function setButtonLoading(
    button,
    loading,
    text
) {

    if (!button) {
        return;
    }

    if (loading) {

        button.dataset.originalText =
            button.innerHTML;

        button.disabled =
            true;

        button.innerHTML =
            `⏳ ${escapeHTML(text)}`;

    } else {

        button.disabled =
            false;

        button.innerHTML =
            button.dataset.originalText ||
            escapeHTML(text);

    }

}


/* =========================================================
   AUTH ERROR MESSAGES
========================================================= */

function getAuthErrorMessage(
    error
) {

    const message =
        error?.message ||
        "";

    if (
        message.toLowerCase()
            .includes(
                "invalid login credentials"
            )
    ) {

        return (
            "Invalid email or password."
        );

    }

    if (
        message.toLowerCase()
            .includes(
                "email not confirmed"
            )
    ) {

        return (
            "Please confirm your email before logging in."
        );

    }

    if (
        message.toLowerCase()
            .includes(
                "user already registered"
            )
    ) {

        return (
            "An account with this email already exists."
        );

    }

    if (
        message.toLowerCase()
            .includes(
                "password should be at least"
            )
    ) {

        return (
            "Password must be at least 6 characters."
        );

    }

    return (
        message ||
        "Something went wrong. Please try again."
    );

}


/* =========================================================
   HELPERS
========================================================= */

function getValue(id) {

    const element =
        document.getElementById(id);

    return element
        ? element.value.trim()
        : "";

}


function formatNumber(number) {

    if (
        Number.isNaN(number)
    ) {

        return "0";

    }

    return new Intl.NumberFormat(
        "en-PK"
    ).format(number);

}


function formatDate(dateValue) {

    if (!dateValue) {
        return "";
    }

    const date =
        new Date(dateValue);

    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return "";

    }

    return date.toLocaleDateString(
        "en-PK",
        {
            year: "numeric",
            month: "short",
            day: "numeric"
        }
    );

}


function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }

    return String(value)
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


function escapeAttribute(value) {

    return escapeHTML(value);

}


function escapeSearch(value) {

    return String(value)
        .replace(
            /[%_,]/g,
            function(match) {

                return "\\" + match;

            }
        );

}


function safeJSON(object) {

    return JSON.stringify(object)
        .replace(
            /'/g,
            "&#39;"
        );

}


/* =========================================================
   KEYBOARD / MODAL SHORTCUTS
========================================================= */

document.addEventListener(
    "keydown",
    function(event) {

        if (
            event.key === "Escape"
        ) {

            closeAllModals();

            closeUserMenu();

            closeMobileMenu();

        }

    }
);


/* =========================================================
   MAKE FUNCTIONS AVAILABLE TO HTML onclick=""
========================================================= */

window.setupNavigation =
    setupNavigation;

window.showHome =
    showHome;

window.showProducts =
    showProducts;

window.showShops =
    showShops;

window.showReportPrice =
    showReportPrice;

window.showProfile =
    showProfile;

window.showMyReports =
    showMyReports;

window.toggleMobileMenu =
    toggleMobileMenu;

window.toggleUserMenu =
    toggleUserMenu;

window.openLoginModal =
    openLoginModal;

window.closeLoginModal =
    closeLoginModal;

window.openSignupModal =
    openSignupModal;

window.closeSignupModal =
    closeSignupModal;

window.openForgotPasswordModal =
    openForgotPasswordModal;

window.closeForgotPasswordModal =
    closeForgotPasswordModal;

window.closePriceDetailsModal =
    closePriceDetailsModal;

window.closeIncorrectReportModal =
    closeIncorrectReportModal;

window.closeModalOnOverlay =
    closeModalOnOverlay;

window.switchToSignup =
    switchToSignup;

window.switchToLogin =
    switchToLogin;

window.togglePassword =
    togglePassword;

window.logoutUser =
    logoutUser;

window.searchFromHome =
    searchFromHome;

window.handleHomeSearch =
    handleHomeSearch;

window.handleProductSearch =
    handleProductSearch;

window.searchProducts =
    searchProducts;

window.searchCategory =
    searchCategory;

window.showPriceDetails =
    showPriceDetails;

window.requestLocation =
    requestLocation;

window.getReportLocation =
    getReportLocation;

window.previewShopPhoto =
    previewShopPhoto;

window.openIncorrectReportModal =
    openIncorrectReportModal;


/* =========================================================
   END
========================================================= */

console.log(
    "PriceCheck script.js loaded successfully."
);