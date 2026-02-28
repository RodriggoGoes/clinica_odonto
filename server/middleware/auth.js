const jwt = require('jsonwebtoken');

     module.exports = (roles = []) => {
       return (req, res, next) => {
         try {
           console.log('Middleware auth chamado com roles:', roles);
           const token = req.header('Authorization')?.replace('Bearer ', '');
           if (!token) {
             console.log('Token não fornecido');
             return res.status(401).json({ message: 'Autenticação necessária.' });
           }

           if (!process.env.JWT_SECRET) {
             console.error('JWT_SECRET não está definido');
             throw new Error('JWT_SECRET não está definido.');
           }

           console.log('Token recebido:', token);
           console.log('JWT_SECRET:', process.env.JWT_SECRET);
           const decoded = jwt.verify(token, process.env.JWT_SECRET);
           console.log('Token decodificado:', decoded);
           req.user = decoded;

           if (roles.length) {
             const userRole = decoded.role ? decoded.role.toLowerCase() : '';
             const normalizedRoles = roles.map(role => role.toLowerCase());
             console.log('Verificando role:', userRole, 'em', normalizedRoles);
             if (!normalizedRoles.includes(userRole)) {
               console.log('Acesso negado: role não permitido');
               return res.status(403).json({ message: 'Acesso negado.' });
             }
           }

           next();
         } catch (err) {
           console.error('Erro de autenticação:', err.message);
           return res.status(401).json({ message: 'Token inválido.' });
         }
       };
     };