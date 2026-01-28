var CANVAS_WIDTH = 1600;
var CANVAS_HEIGHT = 768;

var EDGEBOARD_X = 300;
var EDGEBOARD_Y = 10;

var DISABLE_SOUND_MOBILE = false;

var PRIMARY_FONT_COLOUR = "#ffffff"
var FONT_GAME = "latin_xcn_btregular";

var GAME_PLAYERIO_ID;
var GAME_NAME = "guesswho_multiplayer";
var MULTIPLAYER_TEST_LOCAL = false;

var FPS = 30;
var FPS_TIME      = 1000/FPS;

var STATE_LOADING = 0;
var STATE_MENU    = 1;
var STATE_HELP    = 1;
var STATE_GAME    = 3;

var ON_MOUSE_DOWN = 0;
var ON_MOUSE_UP   = 1;
var ON_MOUSE_OVER = 2;
var ON_MOUSE_OUT  = 3;
var ON_DRAG_START = 4;
var ON_DRAG_END   = 5;
var ON_BUT_YES_DOWN = 6;
var ON_BACK_MENU = 7;
var ON_CHECK = 8;
var ON_RESTART = 9;

var NUM_CHARACTER = 24;
var TIME_CPU_QUESTION;

var TIME_LOOP_WAIT = 1000;
var MIN_AI_THINKING   = 1000;
var MAX_AI_THINKING   = 1500;

var ENABLE_FULLSCREEN;
var ENABLE_CHECK_ORIENTATION;