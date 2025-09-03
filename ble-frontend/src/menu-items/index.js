import dashboard from './dashboard';
import application from './application';
import forms from './forms';
import elements from './elements';
import pages from './pages';
import utilities from './utilities';
import support from './support';
import other from './other';
import master from './master';
import process from './process';
import bletag from './bletag';
import report from './report';
import inventory from './inventory';

// ==============================|| MENU ITEMS ||============================== //

const menuItems = {
    items: [dashboard, master, bletag, inventory, report, application, forms, elements, pages, utilities, support, other]
};

export default menuItems;
