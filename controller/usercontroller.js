const user = require('../Model/usermodel');
const storage = require('node-persist');
const bcrypt = require('bcrypt');
const saltRounds = 10;
storage.initSync();

// bcrypt.hash(plainPassword, saltRounds, function(err, hash) {
//     if (err) throw err;

//     console.log("Hashed password:", hash);

//     // 👉 store `hash` in database, NOT the plain password
// });
exports.insert = async (req, res) => {
    try {

        // bcrypt.hash(req.body.password, saltRounds, function (err, hash) {
        //     if (err) throw err;

        //     req.body.password = hash;
        //     var data = user.create(req.body);
        //     res.status(200).json({
        //         message: "data inserted successfully",
        //         data
        //     });
        // });
        bcrypt.genSalt(saltRounds, function (err, salt) {
            bcrypt.hash(req.body.password, salt, async function (err, hash) {
                req.body.password = hash;
                var data = await user.create(req.body);
                res.status(200).json({
                    message: "data inserted successfully",
                    data
                });
            });
        });


    } catch (error) {
        res.status(400).json({
            message: "validation error",
            error
        });
    }
}

exports.login = async (req, res) => {
    try {
        var data = await user.find({ email: req.params.email });
        var userlogin = await storage.getItem('UserId');
        if (userlogin == undefined) {
            if (data.length == 1) {
                console.log(data[0].password);
                bcrypt.compare(req.body.password, data[0].password, async function (err, result) {
                    if (err) throw err;
                    if (result) {
                        await storage.setItem('UserId', data[0].id)
                        res.status(200).json({
                            status: "login success"
                        });
                    } else {
                        res.status(300).json({
                            status: "Login Failed Check your Email And Password.",
                        });
                    }
                });
                // if (data[0].password == req.body.password) {
                //     await storage.setItem('UserId', data[0].id)
                //     res.status(200).json({

                //         status: "login success",
                //         data
                //     });
                // }
                // else {
                //     res.status(300).json({
                //         status: "Login Failed Check your Email And Password.",
                //     });
                // }
            }
            else {
                res.status(300).json({
                    status: "Login Failed Check your Email And Password...",
                });
            }
        }
        else {
            res.status(300).json({
                status: "User Already Login",
            });
        }

    } catch (error) {
        res.status(400).json({
            message: "validation error",
            error
        });
    }
}


exports.logout = async (req, res) => {
    storage.clear();
    res.status(200).json({
        status: "User Logout Successfully",
    });
}

exports.getAllUser = async (req, res) => {
    try {
        const pagelimit = 2;
        const totdata = await user.countDocuments();
        const totpage = Math.ceil(totdata/pagelimit);
        const page = req.query.page || 1;
        const startindex = (page - 1)*pagelimit
        var data = await user.find().limit(pagelimit).skip(startindex);  
        res.status(200).json({
            status: "success",
            data
        });
    } catch (error) {
        res.status(400).json({
            message: "validation error",    
            error
        });
    }
}



