// import "./style4.css";

function Formcode() {
    return(
        <form action="">
            <div className="nb      flex
                                    justify-center
                                    items-center
                                    gap-17.5
                                    mb-10">
                <p className="  
                    text-(--secondary)
                    font-bold">nirvanna</p>
                <small className="     text-[10px]
                                       text-(--sub)">
                                        Dont have an account! <a href="#" className="  text-(--primary)">Login</a></small>
            </div>

            <div className="head   mb-6.25">
                <h3 className="     text-(--primary)
                                    text-[30px]
                                    mb-2.5">Sign Up For Free.</h3>

                <p className="    text-[15px]
                                  text-(--secondary)">Find balance in your mind.</p>
            </div>

<div className="input grid grid-cols-2 gap-2.5 mb-3.75">

    <div className="min-w-0">
        <label className="block text-[13px] text-(--text) mb-1">Username</label>
        <input
            className="w-full border border-(--text) rounded-[5px] py-1.25 px-2.5 text-sm    placeholder:text-[11px] placeholder:text-(--text)"
            type="text"
            placeholder="Enter username..."
        />
    </div>

    <div className="min-w-0">
        <label className="block text-[13px] text-(--text) mb-1">Fullname</label>
        <input
            className="w-full border border-(--text) rounded-[5px] py-1.25 px-2.5 text-sm  placeholder:text-[11px] placeholder:text-(--text)"
            type="text"
            placeholder="Enter full name..."
        />
    </div>

    <div className="min-w-0">
        <label className="block text-[13px] text-(--text) mb-1   ">Email Address</label>
        <input
            className="w-full border border-(--text) rounded-[5px] py-1.25 px-2.5 text-sm  placeholder:text-[11px] placeholder:text-(--text)"
            type="email"
            placeholder="Enter email..."
        />
    </div>

    <div className="min-w-0">
        <label className="block text-[13px] text-(--text) mb-1">Password</label>
        <input
            className="w-full border border-(--text) rounded-[5px] py-1.25 px-2.5 text-sm      placeholder:text-[11px] placeholder:text-(--text)"
            type="password"
            placeholder="Enter password..."
        />
    </div>

</div>

            <div className="remember    flex
                                        justify-left
                                        items-center
                                        gap-2.5">

                <input className="box    accent-(--primary)  cursor-pointer"   type="checkbox" />

                <p className="check      text-[10px]
                                         text-(--sub)">I accept the <a href="#" className="text-(--text)"><i>Terms and Conditions</i>
                                         </a> and I agree to the <a href="#" className="text-(--text)"><i>Privacy Policy</i></a></p>
            </div>

            <button className="button    border-none rounded-[30px] 
                                         bg-(--primary) 
                                         py-2.5 px-6.25 
                                         mt-2.5 mb-2.5
                                        text-white text-base 
                                        cursor-pointer"> 
                                        Sign Up
            </button>

            <div className="font-icon    flex
                                        justify-left
                                        items-center
                                        gap-2.5
                                        mt-2.5">

                <p className="    text-[10px]
                                  text-(--sub)">OR SIGN IN WITH</p>

                <i className="fa-brands fa-twitter icon    text-(--sub)"></i>
                <i className="fa-brands fa-facebook icon   text-(--sub)"></i>
                <i className="fa-brands fa-google-plus-g icon   text-(--sub)"></i>
            </div>
        </form>

    );
}

export default Formcode;