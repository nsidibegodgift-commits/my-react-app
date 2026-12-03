// import "./style.css"

function Navbar() {
    const buttons = [
        {
            label: "Login",
            href: "/login",
        },
        {
            label: "SignUp",
            href: "/signUp",
        }
    ]
    return (
        // Navbar
        <div className="flex items-center justify-between bg-gray-300 p-2.5"
         flex-wrap>
            <h1 className="text-[20px] font-bold">Student Feedback</h1>
 
            <nav>
                <ul className="flex gap-5">
                    <li><a href="#" className="text-blue-500">Home</a></li>
                    <li><a href="#" 
                    className="hover:text-blue-500">Feedback</a></li>
                    <li><a href="#">About</a></li>
                </ul>
            </nav>

            <div className="nav-buttons flex gap-5 items-center"> 
                {buttons.map((button) => (
                    <a href={button.href} className="text-[14px] bg-blue-600 px-5 py-2.5 rounded-[30px] text-white"
                    >{button.label}</a>
                ))}
            </div>
        </div>
    )
}

export default Navbar;