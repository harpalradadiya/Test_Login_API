var express = require('express');
var router = express.Router();
const user = require('../controller/usercontroller');


router.post('/',user.insert);
router.post('/login/:email',user.login);
router.get('/logout',user.logout);
router.get('/',user.getAllUser);
module.exports = router;
